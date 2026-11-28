-- CinePod Part 1 schema: profiles, titles (movie or episode), favorites.
-- Run this in the Supabase SQL editor. Row Level Security (RLS) is on for every table.

create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  username      text unique not null check (username ~ '^[a-zA-Z0-9_]{3,20}$'),
  avatar_url    text,
  bio           text check (char_length(bio) <= 280),
  is_adult      boolean not null default false check (is_adult),  -- 18+ required
  is_admin      boolean not null default false,
  pods_watched  integer not null default 0,
  created_at    timestamptz not null default now()
);

-- Generic "title" so TV episodes can be added later without a rewrite.
create table public.titles (
  id             bigserial primary key,
  kind           text not null check (kind in ('movie', 'episode')),
  tmdb_id        integer not null,
  name           text not null,
  year           integer,
  poster_path    text,
  runtime_min    integer,
  parent_tmdb_id integer,   -- show id (episodes only)
  season         integer,
  episode        integer,
  on_netflix_us  boolean not null default false,
  checked_at     timestamptz not null default now(),
  unique (kind, tmdb_id)
);

create table public.favorites (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  title_id   bigint not null references public.titles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, title_id)
);
create index favorites_title_idx on public.favorites(title_id);

-- Explicit API access (auto-grant is off). RLS policies below still limit which rows.
grant usage on schema public to authenticated, service_role;
grant select, insert, update on public.profiles  to authenticated;
grant select                 on public.titles    to authenticated;
grant select, insert, delete on public.favorites to authenticated;
grant all on all tables    in schema public to service_role;
grant all on all sequences in schema public to service_role;

alter table public.profiles  enable row level security;
alter table public.titles    enable row level security;
alter table public.favorites enable row level security;

-- Profiles: any signed-in user can read; you can only create/edit your own.
-- is_admin and pods_watched are protected by the trigger below.
create policy "profiles read"   on public.profiles for select to authenticated using (true);
create policy "profiles insert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles update" on public.profiles for update to authenticated using (id = auth.uid());

-- Titles: readable by all signed-in users; only the server (service role) writes.
create policy "titles read" on public.titles for select to authenticated using (true);

-- Favorites: readable by all signed-in users; you manage only your own.
create policy "favorites read"   on public.favorites for select to authenticated using (true);
create policy "favorites insert" on public.favorites for insert to authenticated with check (user_id = auth.uid());
create policy "favorites delete" on public.favorites for delete to authenticated using (user_id = auth.uid());

-- Stop users from making themselves admin or faking stats from the browser.
create function public.protect_profile_fields() returns trigger
language plpgsql set search_path = '' as $$
begin
  if auth.role() = 'authenticated' then
    if tg_op = 'INSERT' then
      new.is_admin := false;
      new.pods_watched := 0;
    else
      new.is_admin := old.is_admin;
      new.pods_watched := old.pods_watched;
    end if;
  end if;
  return new;
end $$;

create trigger profiles_protect before insert or update on public.profiles
  for each row execute function public.protect_profile_fields();

-- Tell the Data API to pick up the new tables immediately.
notify pgrst, 'reload schema';

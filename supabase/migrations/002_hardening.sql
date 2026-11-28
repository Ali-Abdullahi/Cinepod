-- Part 1 hardening: enforce 18+ in the database, lock down the trigger's search_path.
-- Run once in the Supabase SQL editor (already included in schema.sql for fresh setups).
alter table public.profiles add constraint profiles_is_adult check (is_adult);
alter function public.protect_profile_fields() set search_path = '';

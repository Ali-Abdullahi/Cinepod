// TMDB helpers: searchMovies (search box), getMovieForUS (details + is it on US Netflix),
// popularNetflixUS (popular US Netflix movies, cached; used for the login poster wall).
// The TMDB key stays on the server so users never see it.
const BASE = 'https://api.themoviedb.org/3';
const NETFLIX_PROVIDER_ID = 8; // TMDB/JustWatch id for Netflix

async function tmdb(path, params = {}) {
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { Authorization: `Bearer ${process.env.TMDB_READ_TOKEN}` } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`TMDB ${res.status} on ${path}`);
  return res.json();
}

export async function searchMovies(query) {
  const data = await tmdb('/search/movie', { query, include_adult: 'false', region: 'US' });
  return (data?.results || []).slice(0, 10).map((m) => ({
    tmdbId: m.id,
    name: m.title,
    year: m.release_date ? Number(m.release_date.slice(0, 4)) : null,
    posterPath: m.poster_path,
  }));
}

export async function getMovieForUS(tmdbId) {
  const m = await tmdb(`/movie/${tmdbId}`, { append_to_response: 'watch/providers' });
  if (!m) return null;
  const us = m['watch/providers']?.results?.US;
  const onNetflix = (us?.flatrate || []).some((p) => p.provider_id === NETFLIX_PROVIDER_ID);
  return {
    tmdb_id: m.id,
    name: m.title,
    year: m.release_date ? Number(m.release_date.slice(0, 4)) : null,
    poster_path: m.poster_path,
    runtime_min: m.runtime || null,
    on_netflix_us: onNetflix,
  };
}

// Popular movies on US Netflix. Cached in memory for 6h so public page loads don't hit TMDB each time.
let popularCache = { at: 0, items: [] };
export async function popularNetflixUS() {
  if (Date.now() - popularCache.at < 6 * 3600_000 && popularCache.items.length) return popularCache.items;
  const data = await tmdb('/discover/movie', {
    watch_region: 'US',
    with_watch_providers: String(NETFLIX_PROVIDER_ID),
    with_watch_monetization_types: 'flatrate',
    sort_by: 'popularity.desc',
    include_adult: 'false',
  });
  const items = (data?.results || [])
    .filter((m) => m.poster_path)
    .slice(0, 18)
    .map((m) => ({ tmdbId: m.id, name: m.title, posterPath: m.poster_path }));
  popularCache = { at: Date.now(), items };
  return items;
}

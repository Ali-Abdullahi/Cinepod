// TMDB helpers: searchMovies (search box), getMovieForUS (details + is it on US Netflix).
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

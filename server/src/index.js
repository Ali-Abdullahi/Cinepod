// CinePod server ("the brain"): Express app entry.
// Part 1: health check, TMDB title search, popular titles, add-favorite (verifies the title is on US Netflix).
// Main pieces: requireUser (auth middleware), /titles/search, /titles/popular (public), /favorites.
import express from 'express';
import cors from 'cors';
import { supabaseAdmin, requireUser } from './auth.js';
import { searchMovies, getMovieForUS, popularNetflixUS } from './tmdb.js';

const app = express();
app.use(cors({ origin: process.env.WEB_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.get('/health', (_req, res) => res.json({ ok: true }));

// Public: only poster data, no user info. Powers the login page poster wall.
app.get('/titles/popular', async (_req, res) => {
  try {
    res.json({ results: await popularNetflixUS() });
  } catch (err) {
    console.error('popular failed', err);
    res.status(502).json({ error: 'Unavailable right now.' });
  }
});

app.get('/titles/search', requireUser, async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) return res.json({ results: [] });
  try {
    res.json({ results: await searchMovies(q) });
  } catch (err) {
    console.error('search failed', err);
    res.status(502).json({ error: 'Movie search is unavailable right now.' });
  }
});

// Adds a favorite. The server checks TMDB so only real US Netflix titles get stored.
app.post('/favorites', requireUser, async (req, res) => {
  const tmdbId = Number(req.body?.tmdbId);
  if (!Number.isInteger(tmdbId)) return res.status(400).json({ error: 'tmdbId required' });

  try {
    const movie = await getMovieForUS(tmdbId);
    if (!movie) return res.status(404).json({ error: 'Movie not found.' });
    if (!movie.on_netflix_us) return res.status(422).json({ error: 'That movie is not on US Netflix right now.' });

    const { data: title, error: tErr } = await supabaseAdmin
      .from('titles')
      .upsert({ kind: 'movie', ...movie, checked_at: new Date().toISOString() }, { onConflict: 'kind,tmdb_id' })
      .select()
      .single();
    if (tErr) throw tErr;

    const { error: fErr } = await supabaseAdmin
      .from('favorites')
      .upsert({ user_id: req.user.id, title_id: title.id }, { onConflict: 'user_id,title_id', ignoreDuplicates: true });
    if (fErr?.code === '23503') return res.status(409).json({ error: 'Finish setting up your profile first.' });
    if (fErr) throw fErr;

    res.status(201).json({ title });
  } catch (err) {
    console.error('add favorite failed', err);
    res.status(500).json({ error: 'Could not add favorite.' });
  }
});

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`CinePod server on http://localhost:${port}`));

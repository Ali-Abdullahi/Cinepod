// Profile page: shows your profile + favorites; search TMDB and add/remove favorites (US Netflix only).
import { useEffect, useState } from 'react';
import { supabase, api } from '../lib/supabase.js';
import { useAuth } from '../lib/useAuth.jsx';

const IMG = 'https://image.tmdb.org/t/p/w154';

export default function Profile() {
  const { profile, signOut } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [msg, setMsg] = useState('');

  const loadFavorites = async () => {
    const { data } = await supabase
      .from('favorites')
      .select('title_id, titles(id, name, year, poster_path)')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });
    setFavorites(data || []);
  };

  useEffect(() => { loadFavorites(); }, [profile.id]);

  // Debounced search so we don't call TMDB on every keystroke.
  useEffect(() => {
    if (query.trim().length < 2) return setResults([]);
    const t = setTimeout(() => {
      api(`/titles/search?q=${encodeURIComponent(query)}`)
        .then((r) => setResults(r.results))
        .catch((e) => setMsg(e.message));
    }, 350);
    return () => clearTimeout(t);
  }, [query]);

  const add = async (tmdbId) => {
    setMsg('');
    try {
      await api('/favorites', { method: 'POST', body: JSON.stringify({ tmdbId }) });
      setQuery('');
      loadFavorites();
    } catch (e) {
      setMsg(e.message);
    }
  };

  const remove = async (titleId) => {
    await supabase.from('favorites').delete().eq('user_id', profile.id).eq('title_id', titleId);
    loadFavorites();
  };

  return (
    <main className="card wide">
      <header className="row">
        <div>
          <h1>@{profile.username}</h1>
          {profile.bio && <p>{profile.bio}</p>}
          <p className="muted">
            {profile.pods_watched} pods watched · member since {new Date(profile.created_at).toLocaleDateString()}
          </p>
        </div>
        <button onClick={signOut}>Sign out</button>
      </header>

      <h2>Favorites</h2>
      <input placeholder="Search a movie to add…" value={query} onChange={(e) => setQuery(e.target.value)} />
      {msg && <p className="error">{msg}</p>}
      {results.length > 0 && (
        <ul className="results">
          {results.map((r) => (
            <li key={r.tmdbId} onClick={() => add(r.tmdbId)}>
              {r.name} {r.year && <span className="muted">({r.year})</span>}
            </li>
          ))}
        </ul>
      )}

      <div className="grid">
        {favorites.map(({ titles: t }) => (
          <figure key={t.id}>
            {t.poster_path ? <img src={IMG + t.poster_path} alt={t.name} /> : <div className="noposter">{t.name}</div>}
            <figcaption>
              {t.name} <button className="link" onClick={() => remove(t.id)}>remove</button>
            </figcaption>
          </figure>
        ))}
        {favorites.length === 0 && <p className="muted">No favorites yet. They power your matches.</p>}
      </div>
    </main>
  );
}

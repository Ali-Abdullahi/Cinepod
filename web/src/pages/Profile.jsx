// Profile page: profile header (avatar, bio, stats) + favorites poster grid.
// Search TMDB and add favorites (the server checks they're on US Netflix); hover a poster to remove it.
import { useCallback, useEffect, useState } from 'react';
import { supabase, api } from '../lib/supabase.js';
import { useAuth } from '../lib/useAuth.jsx';
import Avatar from '../components/Avatar.jsx';

const IMG = 'https://image.tmdb.org/t/p/w342';
const THUMB = 'https://image.tmdb.org/t/p/w92';

function SearchIcon() {
  return (
    <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export default function Profile() {
  const { profile } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [adding, setAdding] = useState(null); // tmdbId being checked/added
  const [msg, setMsg] = useState('');

  const loadFavorites = useCallback(async () => {
    const { data, error } = await supabase
      .from('favorites')
      .select('title_id, titles(id, name, year, poster_path)')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false });
    setLoaded(true);
    if (error) return setMsg('Could not load favorites.');
    setFavorites(data || []);
  }, [profile.id]);

  useEffect(() => { loadFavorites(); }, [loadFavorites]);

  // Debounced search; `stale` drops responses from older keystrokes that arrive late.
  useEffect(() => {
    let stale = false;
    const q = query.trim();
    const t = setTimeout(() => {
      if (q.length < 2) return setResults([]);
      api(`/titles/search?q=${encodeURIComponent(q)}`)
        .then((r) => { if (!stale) { setResults(r.results); setMsg(''); } })
        .catch((e) => { if (!stale) setMsg(e.message); });
    }, 350);
    return () => { stale = true; clearTimeout(t); };
  }, [query]);

  const add = async (tmdbId) => {
    setMsg('');
    setAdding(tmdbId);
    try {
      await api('/favorites', { method: 'POST', body: JSON.stringify({ tmdbId }) });
      setQuery('');
      loadFavorites();
    } catch (e) {
      setMsg(e.message);
    } finally {
      setAdding(null);
    }
  };

  const remove = async (titleId) => {
    const { error } = await supabase.from('favorites').delete().eq('user_id', profile.id).eq('title_id', titleId);
    if (error) return setMsg('Could not remove favorite.');
    loadFavorites();
  };

  const memberSince = new Date(profile.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <main className="container page">
      <section className="profile-hero">
        <div className="rgb-line" aria-hidden="true" />
        <Avatar src={profile.avatar_url} name={profile.username} size={104} />
        <div className="profile-info">
          <h1 className="keep-case">@{profile.username}</h1>
          {profile.bio && <p className="profile-bio keep-case">{profile.bio}</p>}
          <div className="stats">
            <span className="stat"><b>{profile.pods_watched}</b> pods watched</span>
            <span className="stat"><b>{favorites.length}</b> favorites</span>
            <span className="stat">Member since <b>{memberSince}</b></span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Favorites<span className="count">{favorites.length}</span></h2>
            <p className="muted">Films you'd watch again anytime. We use them to match you with people who love them too.</p>
          </div>
          <div className="search" onKeyDown={(e) => e.key === 'Escape' && setQuery('')}>
            <SearchIcon />
            <input className="input" placeholder="Add a movie on US Netflix…" value={query} onChange={(e) => setQuery(e.target.value)} />
            {results.length > 0 && (
              <ul className="dropdown">
                {results.map((r) => (
                  <li key={r.tmdbId}>
                    <button onClick={() => add(r.tmdbId)} disabled={adding !== null}>
                      {r.posterPath ? <img src={THUMB + r.posterPath} alt="" /> : <span className="thumb" />}
                      <span className="meta">
                        <div>{r.name}</div>
                        <span className="faint">{r.year || '—'}</span>
                      </span>
                      {adding === r.tmdbId
                        ? <span className="add-hint"><span className="spinner" /></span>
                        : <span className="add-hint">+ Add</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {msg && <p className="alert alert-error">{msg}</p>}

        {loaded && favorites.length === 0 ? (
          <div className="empty">
            <h3>No favorites yet</h3>
            <p className="muted">Search for a movie above. Your favorites power your matches.</p>
          </div>
        ) : (
          <div className="posters">
            {favorites.map(({ titles: t }) => (
              <figure className="poster" key={t.id}>
                <div className="poster-art">
                  {t.poster_path ? <img src={IMG + t.poster_path} alt={t.name} loading="lazy" /> : <div className="noart">{t.name}</div>}
                </div>
                <button className="poster-remove" onClick={() => remove(t.id)} aria-label={`Remove ${t.name}`} title="Remove">✕</button>
                <figcaption>{t.name}{t.year && <span>{t.year}</span>}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

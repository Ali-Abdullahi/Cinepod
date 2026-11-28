// Login page: hero pitch over a wall of popular Netflix posters and a neon grid floor, with Google sign-in and an email magic link backup.
import { useEffect, useState } from 'react';
import { supabase, api } from '../lib/supabase.js';
import Logo from '../components/Logo.jsx';

const IMG = 'https://image.tmdb.org/t/p/w185';

function PosterWall() {
  const [posters, setPosters] = useState([]);
  useEffect(() => {
    api('/titles/popular').then((r) => setPosters(r.results)).catch(() => {});
  }, []);
  // Placeholder tiles until posters load (or if the server is down), so the layout never jumps.
  const tiles = posters.length ? posters : Array.from({ length: 18 }, () => null);
  return (
    <div className="poster-wall" aria-hidden="true">
      {tiles.map((p, i) => (p ? <img key={p.tmdbId} src={IMG + p.posterPath} alt="" /> : <div key={i} />))}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState(null); // { type: 'info' | 'error', text }

  const google = async () => {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
    if (error) setMsg({ type: 'error', text: error.message });
  };

  const sendLink = async (e) => {
    e.preventDefault();
    setSending(true);
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
    setSending(false);
    setMsg(error ? { type: 'error', text: error.message } : { type: 'info', text: `Check ${email} for your sign-in link.` });
  };

  return (
    <div className="auth">
      <PosterWall />
      <div className="grid-floor" aria-hidden="true" />
      <header className="auth-top container"><Logo height={80} /></header>

      <main className="auth-body container">
        <section className="hero">
          <h1>Watch it <em>together.</em></h1>
          <p className="hero-sub">
            Get matched with people who love the same film, right now. Press play on Netflix and watch in perfect sync.
          </p>
          <ul className="hero-points">
            <li><span><b>Small pods</b> of 2–5 film lovers, never a crowded room.</span></li>
            <li><span><b>Perfect sync</b>: pause, ads and buffering are handled for everyone.</span></li>
            <li><span><b>Talk it through</b> with voice, video or text chat.</span></li>
          </ul>
        </section>

        <section className="panel">
          <div className="rgb-line panel-top" aria-hidden="true" />
          <div className="panel-head">
            <span className="step">Now showing</span>
            <h2>Find your pod</h2>
            <p className="muted">Sign in to start matching.</p>
          </div>
          <button className="btn btn-google btn-block" onClick={google}>
            <GoogleIcon /> Continue with Google
          </button>
          <div className="divider">or</div>
          <form onSubmit={sendLink}>
            <label className="field">
              <span className="field-label">Email</span>
              <input className="input" type="email" required placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <button className="btn btn-primary btn-block" type="submit" disabled={sending}>
              {sending ? <><span className="spinner" /> Sending…</> : 'Email me a sign-in link'}
            </button>
          </form>
          {msg && <p className={`alert alert-${msg.type}`}>{msg.text}</p>}
          <p className="fineprint">18+ only. You'll need your own Netflix account.</p>
        </section>
      </main>
    </div>
  );
}

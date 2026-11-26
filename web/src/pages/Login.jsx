// Login page: Google sign-in, plus email magic link as a backup.
import { useState } from 'react';
import { supabase } from '../lib/supabase.js';

export default function Login() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  const google = () =>
    supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });

  const sendLink = async (e) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
    setMsg(error ? error.message : 'Check your email for a sign-in link.');
  };

  return (
    <main className="card">
      <h1>CinePod</h1>
      <p>Watch movies you love with people who love them too.</p>
      <button onClick={google}>Continue with Google</button>
      <form onSubmit={sendLink}>
        <input type="email" required placeholder="or use your email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button type="submit">Email me a link</button>
      </form>
      {msg && <p className="muted">{msg}</p>}
    </main>
  );
}

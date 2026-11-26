// Onboarding page: pick a username, short bio, confirm 18+. Creates the profile row.
import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/useAuth.jsx';

export default function Onboarding() {
  const { user, refreshProfile } = useAuth();
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [adult, setAdult] = useState(false);
  const [error, setError] = useState('');

  const save = async (e) => {
    e.preventDefault();
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) return setError('Username: 3–20 letters, numbers or _.');
    if (!adult) return setError('You must be 18 or older to use CinePod.');

    const { error } = await supabase.from('profiles').insert({
      id: user.id,
      username,
      bio: bio || null,
      is_adult: true,
      avatar_url: user.user_metadata?.avatar_url ?? null,
    });
    if (error) return setError(error.code === '23505' ? 'That username is taken.' : error.message);
    refreshProfile();
  };

  return (
    <main className="card">
      <h1>Set up your profile</h1>
      <form onSubmit={save}>
        <input placeholder="username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <textarea placeholder="short bio (optional)" maxLength={280} value={bio} onChange={(e) => setBio(e.target.value)} />
        <label>
          <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} /> I am 18 or older
        </label>
        <button type="submit">Continue</button>
      </form>
      {error && <p className="error">{error}</p>}
    </main>
  );
}

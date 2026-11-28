// Onboarding page: pick a username, short bio, confirm 18+. Creates the profile row.
import { useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useAuth } from '../lib/useAuth.jsx';
import Logo from '../components/Logo.jsx';
import Avatar from '../components/Avatar.jsx';

const BIO_MAX = 280;

export default function Onboarding() {
  const { user, refreshProfile, signOut } = useAuth();
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [adult, setAdult] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const avatarUrl = user.user_metadata?.avatar_url ?? null;

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) return setError('Username: 3–20 letters, numbers or _.');
    if (!adult) return setError('You must be 18 or older to use CinePod.');

    setSaving(true);
    const { error } = await supabase.from('profiles').insert({
      id: user.id,
      username,
      bio: bio || null,
      is_adult: true,
      avatar_url: avatarUrl,
    });
    setSaving(false);
    if (error) return setError(error.code === '23505' ? 'That username is taken.' : error.message);
    refreshProfile();
  };

  return (
    <div className="center-screen stage">
      <div className="grid-floor" aria-hidden="true" />
      <div className="onboard">
        <Logo height={72} />
        <section className="panel">
          <div className="rgb-line panel-top" aria-hidden="true" />
          <div className="panel-head">
            <span className="step">Almost there</span>
            <h2>Set up your profile</h2>
            <p className="muted">This is how your pod sees you.</p>
          </div>

          <div className="onboard-who">
            <Avatar src={avatarUrl} name={username || user.email || '?'} size={52} />
            <div>
              <div className="keep-case" style={{ fontWeight: 600 }}>{username ? `@${username}` : 'Your username'}</div>
              <div className="faint keep-case" style={{ fontSize: '0.85rem' }}>{user.email}</div>
            </div>
          </div>

          <form onSubmit={save}>
            <label className="field">
              <span className="field-label">Username</span>
              <div className="input-prefix">
                <span>@</span>
                <input className="input" placeholder="filmfan_42" maxLength={20} value={username} onChange={(e) => setUsername(e.target.value)} />
              </div>
              <span className="field-hint">3–20 letters, numbers or _</span>
            </label>
            <label className="field">
              <span className="field-label">Bio <span className="faint">(optional)</span></span>
              <textarea className="input" placeholder="The films you can't stop talking about…" maxLength={BIO_MAX} value={bio} onChange={(e) => setBio(e.target.value)} />
              <span className="field-hint"><span /><span>{bio.length}/{BIO_MAX}</span></span>
            </label>
            <label className="check">
              <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
              I confirm I am 18 or older.
            </label>
            {error && <p className="alert alert-error">{error}</p>}
            <button className="btn btn-primary btn-block" type="submit" disabled={saving}>
              {saving ? <><span className="spinner" /> Saving…</> : 'Continue'}
            </button>
          </form>
        </section>
        <button className="btn btn-ghost btn-sm" style={{ alignSelf: 'center' }} onClick={signOut}>Use a different account</button>
      </div>
    </div>
  );
}

// Nav: top bar for signed-in pages. Logo, section links (Lineup/Pods marked "soon" until built), user + sign out.
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../lib/useAuth.jsx';
import Logo from './Logo.jsx';
import Avatar from './Avatar.jsx';

export default function Nav() {
  const { profile, signOut } = useAuth();
  return (
    <nav className="nav">
      <div className="container">
        <Link to="/profile"><Logo height={60} /></Link>
        <div className="nav-links">
          <span className="nav-link disabled">Lineup <span className="soon">soon</span></span>
          <span className="nav-link disabled">Pods <span className="soon">soon</span></span>
          <NavLink to="/profile" className="nav-link">Profile</NavLink>
        </div>
        <div className="nav-user">
          <Avatar src={profile.avatar_url} name={profile.username} size={32} />
          <span className="nav-user-name keep-case">@{profile.username}</span>
          <button className="btn btn-ghost btn-sm" onClick={signOut}>Sign out</button>
        </div>
      </div>
    </nav>
  );
}

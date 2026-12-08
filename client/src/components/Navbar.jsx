import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="navbar">
      <div className="brand">JobTrackr</div>
      <nav>
        <NavLink to="/" end>Board</NavLink>
        <NavLink to="/stats">Stats</NavLink>
        <NavLink to="/resume">Resume</NavLink>
      </nav>
      <div className="nav-user">
        {user?.avatar && <img className="avatar" src={user.avatar} alt="" referrerPolicy="no-referrer" />}
        <span className="muted">Hi, {user?.name}</span>
        <button className="btn ghost" onClick={logout}>Log out</button>
      </div>
    </header>
  );
}

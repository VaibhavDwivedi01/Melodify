import { Link, useLocation } from "react-router-dom";

export default function NavBar({ user, onLogout }) {
  const location = useLocation();
  const isActive = (path) => location.pathname === path ? "nav-link active" : "nav-link";

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <Link to="/" className="brand-link">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18V5l12-2v13"></path>
            <circle cx="6" cy="18" r="3"></circle>
            <circle cx="18" cy="16" r="3"></circle>
          </svg>
          <span className="text-gradient">Melodify</span>
        </Link>
      </div>

      <div className="navbar-links">
        <Link to="/" className={isActive("/")}>Discover</Link>
        <Link to="/albums" className={isActive("/albums")}>Albums</Link>
        <Link to="/trending" className={isActive("/trending")}>Trending</Link>
        {user?.role === "artist" && <Link to="/upload" className={isActive("/upload")}>Upload</Link>}
        {user && <Link to="/playlists" className={isActive("/playlists")}>Playlists</Link>}
      </div>

      <div className="navbar-actions">
        {user ? (
          <>
            <Link to={`/profile/${user._id}`} className="profile-pill">
              <img src={user.avatar} alt={user.username} />
              <span>{user.username}</span>
            </Link>
            <button className="btn btn-outline" onClick={onLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline">Login</Link>
            <Link to="/register" className="btn btn-primary">Register</Link>
          </>
        )}
      </div>
    </header>
  );
}

import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate('/');
  }

  function isActive(path) {
    return location.pathname === path ? 'nav-link active' : 'nav-link';
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'} className="brand" onClick={() => setMenuOpen(false)}>
          <div className="brand-mark" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
              <path d="m3.3 7 8.7 5 8.7-5" />
              <path d="M12 22V12" />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-name">SwiftParcel</span>
            <span className="brand-tagline">Every Parcel Has a Story.</span>
          </div>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          {!token ? (
            <Link to="/" className={isActive('/')} onClick={() => setMenuOpen(false)}>
              Sign In
            </Link>
          ) : (
            <>
              <Link to="/book" className={isActive('/book')} onClick={() => setMenuOpen(false)}>
                Book Parcel
              </Link>
              <Link to="/my-parcels" className={isActive('/my-parcels')} onClick={() => setMenuOpen(false)}>
                My Parcels
              </Link>
              {role === 'agent' && (
                <Link to="/agent" className={isActive('/agent')} onClick={() => setMenuOpen(false)}>
                  Agent Panel
                </Link>
              )}

              <div className="nav-user">
                <span className="user-pill">
                  <span className="user-dot" />
                  {customer?.name || 'User'}
                  <span className="role-tag">{role}</span>
                </span>
                <button type="button" className="btn-logout" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

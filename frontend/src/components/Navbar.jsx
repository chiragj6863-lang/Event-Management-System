import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Sun, Moon, LogOut, LayoutDashboard, Calendar, Compass, ChevronDown } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <nav className="navbar glass">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-accent">Event</span>Flow
        </Link>

        <div className="navbar-links">
          <Link to="/" className="nav-link">
            <Compass size={18} />
            <span>Explore</span>
          </Link>

          {user && (
            <>
              {user.role === 'attendee' && (
                <Link to="/dashboard" className="nav-link">
                  <Calendar size={18} />
                  <span>My Tickets</span>
                </Link>
              )}
              {user.role !== 'attendee' && (
                <Link to="/dashboard" className="nav-link">
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </Link>
              )}
            </>
          )}
        </div>

        <div className="navbar-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle Theme">
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          {user ? (
            <div className="user-profile-menu">
              <button className="profile-trigger" onClick={() => setDropdownOpen(!dropdownOpen)}>
                {user.profileImage ? (
                  <img src={user.profileImage} alt={user.name} className="profile-avatar" />
                ) : (
                  <div className="profile-avatar-fallback">{getInitials(user.name)}</div>
                )}
                <span className="profile-name">{user.name.split(' ')[0]}</span>
                <ChevronDown size={14} className={`chevron-icon ${dropdownOpen ? 'rotated' : ''}`} />
              </button>

              {dropdownOpen && (
                <div className="profile-dropdown glass">
                  <div className="dropdown-header">
                    <p className="user-fullname">{user.name}</p>
                    <span className={`role-badge role-${user.role}`}>{user.role}</span>
                  </div>
                  <div className="dropdown-divider"></div>

                  <Link to="/dashboard" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <LayoutDashboard size={16} />
                    <span>Dashboard</span>
                  </Link>

                  <button className="dropdown-item logout-btn" onClick={handleLogout}>
                    <LogOut size={16} />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                Sign In
              </Link>
              <Link to="/login?register=true" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                Register
              </Link>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .navbar {
          position: sticky;
          top: 0;
          z-index: 1000;
          height: 70px;
          display: flex;
          align-items: center;
          border-bottom: 1px solid var(--border-color);
          box-shadow: var(--shadow-sm);
        }

        .navbar-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 1.5rem;
        }

        .navbar-brand {
          font-size: 1.5rem;
          font-weight: 800;
          letter-spacing: -0.03em;
          color: var(--text-primary);
        }

        .brand-accent {
          background: linear-gradient(45deg, var(--primary), var(--accent));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .navbar-links {
          display: flex;
          gap: 1.5rem;
        }

        @media (max-width: 640px) {
          .navbar-links {
            display: none;
          }
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-secondary);
          font-weight: 500;
          font-size: 0.95rem;
          padding: 0.5rem;
          border-radius: var(--radius-sm);
        }

        .nav-link:hover {
          color: var(--primary);
          background-color: var(--primary-glow);
        }

        .navbar-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .theme-toggle {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          color: var(--text-secondary);
          transition: background-color 0.2s, color 0.2s;
        }

        .theme-toggle:hover {
          background-color: var(--bg-tertiary);
          color: var(--text-primary);
        }

        .user-profile-menu {
          position: relative;
        }

        .profile-trigger {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.35rem 0.75rem;
          border-radius: 9999px;
          background-color: var(--bg-tertiary);
          border: 1px solid var(--border-color);
          transition: all 0.2s;
        }

        .profile-trigger:hover {
          background-color: var(--border-color);
        }

        .profile-avatar {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          object-fit: cover;
        }

        .profile-avatar-fallback {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--primary), var(--accent));
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 700;
        }

        .profile-name {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        @media (max-width: 480px) {
          .profile-name {
            display: none;
          }
        }

        .chevron-icon {
          color: var(--text-muted);
          transition: transform 0.2s;
        }

        .chevron-icon.rotated {
          transform: rotate(180deg);
        }

        .profile-dropdown {
          position: absolute;
          right: 0;
          top: calc(100% + 8px);
          width: 220px;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
          box-shadow: var(--shadow-lg);
          padding: 0.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .dropdown-header {
          padding: 0.5rem 0.75rem;
        }

        .user-fullname {
          font-weight: 600;
          font-size: 0.95rem;
          color: var(--text-primary);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .role-badge {
          display: inline-block;
          font-size: 0.7rem;
          text-transform: uppercase;
          font-weight: 800;
          padding: 0.15rem 0.4rem;
          border-radius: 4px;
          margin-top: 4px;
        }

        .role-admin { background-color: rgba(239, 68, 68, 0.15); color: var(--danger); }
        .role-organizer { background-color: rgba(245, 158, 11, 0.15); color: var(--warning); }
        .role-attendee { background-color: rgba(16, 185, 129, 0.15); color: var(--success); }

        .dropdown-divider {
          height: 1px;
          background-color: var(--border-color);
          margin: 0.25rem 0;
        }

        .dropdown-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.6rem 0.75rem;
          border-radius: var(--radius-sm);
          font-size: 0.9rem;
          color: var(--text-secondary);
          width: 100%;
          text-align: left;
        }

        .dropdown-item:hover {
          background-color: var(--primary-glow);
          color: var(--primary);
        }

        .logout-btn:hover {
          background-color: rgba(239, 68, 68, 0.1);
          color: var(--danger);
        }

        .auth-buttons {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
      `}</style>
    </nav>
  );
};

export default Navbar;

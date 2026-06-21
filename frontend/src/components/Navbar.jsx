import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// ── Inline icons ─────────────────────────────────────────────────────────────
const MenuIcon = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="6"  x2="21" y2="6" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

const BellIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

const LogoutIcon = () => (
  <svg width={15} height={15} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

// Route label map
const ROUTE_LABELS = {
  '/dashboard':  { label: 'Dashboard',     sub: 'Welcome back' },
  '/detect':     { label: 'Detect Intent', sub: 'Analyze code requests with AI' },
  '/analytics':  { label: 'Analytics',     sub: 'Charts & insights' },
  '/history':    { label: 'History',       sub: 'Your detection history' },
  '/profile':    { label: 'My Profile',    sub: 'Account details & activity' },
  '/settings':   { label: 'Settings',      sub: 'Customize your experience' },
  '/admin':      { label: 'Admin Panel',   sub: 'All prediction logs' },
};

/**
 * Navbar — sticky top bar with page title, breadcrumb, user avatar, and hamburger.
 */
const Navbar = ({ onMenuToggle }) => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const route = ROUTE_LABELS[pathname] || { label: 'IntentAI', sub: '' };

  const getInitials = (name = '') =>
    name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="top-navbar" role="banner">
      {/* Left: hamburger (mobile) + page title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          className="btn-ghost"
          onClick={onMenuToggle}
          style={{ padding: '0.5rem', display: 'none' }}
          id="navbar-menu-btn"
          aria-label="Open navigation menu"
        >
          <MenuIcon />
        </button>

        <div>
          <h1 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#e2e8f0', lineHeight: 1.2 }}>
            {route.label}
          </h1>
          {route.sub && (
            <p style={{ margin: 0, fontSize: '0.75rem', color: '#475569', fontWeight: 400 }}>
              {route.sub}
            </p>
          )}
        </div>
      </div>

      {/* Right: bell + user badge + logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        {/* Notification bell */}
        <button
          className="btn-ghost"
          style={{ padding: '0.5rem', position: 'relative' }}
          aria-label="Notifications"
          id="navbar-bell-btn"
        >
          <BellIcon />
          <span style={{
            position: 'absolute', top: 6, right: 6,
            width: 7, height: 7, borderRadius: '50%',
            background: '#6366f1', border: '1.5px solid #080b14',
          }} />
        </button>

        {/* User avatar */}
        <div
          style={{
            width: 34, height: 34, borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.8rem', fontWeight: 700, color: '#fff',
            border: '2px solid rgba(99,102,241,0.35)',
            flexShrink: 0,
          }}
          title={`${user?.username} · ${user?.role}`}
          aria-label={`Logged in as ${user?.username}`}
        >
          {getInitials(user?.username)}
        </div>

        {/* User name (hidden on mobile) */}
        <span id="navbar-username" style={{
          fontSize: '0.82rem', fontWeight: 600, color: '#94a3b8',
        }}>
          {user?.username}
        </span>

        {/* Logout button */}
        <button
          id="navbar-logout-btn"
          className="btn-danger"
          onClick={handleLogout}
          title="Sign out"
          style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
        >
          <LogoutIcon />
          <span id="navbar-logout-label">Sign Out</span>
        </button>
      </div>

      <style>{`
        @media (max-width: 768px) {
          #navbar-menu-btn    { display: flex !important; }
          #navbar-username    { display: none !important; }
          #navbar-logout-label{ display: none !important; }
        }
      `}</style>
    </header>
  );
};

export default Navbar;

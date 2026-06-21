import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// ── Icon components (inline SVG, no extra deps) ─────────────────────────────
const Icon = ({ d, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const ICONS = {
  dashboard:  'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10',
  detect:     'M12 20h9 M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z',
  analytics:  'M18 20V10 M12 20V4 M6 20v-6',
  history:    'M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  profile:    'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  settings:   'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
  admin:      'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  logout:     'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
  brain:      'M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2z M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2z',
};

const NAV_ITEMS = [
  { to: '/dashboard',  label: 'Dashboard',      icon: ICONS.dashboard },
  { to: '/detect',     label: 'Detect Intent',  icon: ICONS.detect },
  { to: '/analytics',  label: 'Analytics',      icon: ICONS.analytics },
  { to: '/history',    label: 'History',        icon: ICONS.history },
  { to: '/profile',    label: 'Profile',        icon: ICONS.profile },
  { to: '/settings',   label: 'Settings',       icon: ICONS.settings },
];

const ADMIN_ITEMS = [
  { to: '/admin', label: 'Admin Logs', icon: ICONS.admin },
];

/**
 * Sidebar — fixed left navigation with brand, nav links, user profile, and logout.
 */
const Sidebar = ({ mobileOpen, onClose }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name = '') =>
    name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
            zIndex: 49, backdropFilter: 'blur(4px)',
          }}
          onClick={onClose}
        />
      )}

      <aside
        className={`sidebar ${mobileOpen ? 'open' : ''}`}
        aria-label="Main navigation"
      >
        {/* ── Brand ─────────────────────────────────────────────────── */}
        <div style={{ padding: '0.25rem 0.5rem 1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
            <div
              style={{
                width: 36, height: 36,
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                borderRadius: '0.65rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 16px rgba(99,102,241,0.4)',
                flexShrink: 0,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="white" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d={ICONS.brain} />
              </svg>
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#f1f5f9', letterSpacing: '-0.02em' }}>
                IntentAI
              </div>
              <div style={{ fontSize: '0.68rem', color: '#475569', fontWeight: 500 }}>
                Code Intelligence
              </div>
            </div>
          </div>
        </div>

        {/* ── Nav section label ──────────────────────────────────────── */}
        <div style={{ padding: '0 0.5rem 0.4rem', marginBottom: '0.2rem' }}>
          <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Main Menu
          </span>
        </div>

        {/* ── Navigation links ───────────────────────────────────────── */}
        <nav style={{ flex: 1, overflowY: 'auto' }}>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            {NAV_ITEMS.map(({ to, label, icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
                  onClick={onClose}
                >
                  <Icon d={icon} size={17} />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Admin section */}
          {isAdmin && (
            <>
              <div style={{ padding: '1rem 0.5rem 0.4rem', marginTop: '0.5rem' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  Administration
                </span>
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                {ADMIN_ITEMS.map(({ to, label, icon }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
                      onClick={onClose}
                    >
                      <Icon d={icon} size={17} />
                      {label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </>
          )}
        </nav>

        {/* ── User profile & logout ──────────────────────────────────── */}
        <div style={{
          marginTop: 'auto',
          padding: '1rem 0.5rem 0.25rem',
          borderTop: '1px solid rgba(255,255,255,0.05)',
        }}>
          {/* User card */}
          <div className="glass-card rounded-xl" style={{ padding: '0.7rem 0.8rem', marginBottom: '0.6rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              {/* Avatar */}
              <div
                style={{
                  width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.8rem', fontWeight: 700, color: '#fff',
                  border: '2px solid rgba(99,102,241,0.4)',
                }}
              >
                {getInitials(user?.username)}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user?.username || 'User'}
                </div>
                <div style={{ fontSize: '0.68rem', color: '#475569' }}>
                  {user?.role || 'USER'}
                </div>
              </div>
            </div>
          </div>

          {/* Logout button */}
          <button
            className="btn-danger"
            onClick={handleLogout}
            style={{ width: '100%', justifyContent: 'center' }}
            id="sidebar-logout-btn"
          >
            <Icon d={ICONS.logout} size={15} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

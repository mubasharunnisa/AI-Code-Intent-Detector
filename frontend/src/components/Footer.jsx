import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Footer = () => {
  const { pathname } = useLocation();
  const year = new Date().getFullYear();

  return (
    <footer style={{
      borderTop: '1px solid rgba(255,255,255,0.05)',
      padding: '1rem 1.75rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: '0.75rem',
      background: 'rgba(8,11,20,0.6)',
      backdropFilter: 'blur(12px)',
      position: 'relative',
      zIndex: 1,
    }}>
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <div style={{
          width: 22, height: 22, borderRadius: '0.35rem',
          background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.65rem',
        }}>🧠</div>
        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569' }}>
          IntentAI © {year}
        </span>
      </div>

      {/* Links */}
      <div style={{ display: 'flex', gap: '1.25rem' }}>
        {[
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/detect',    label: 'Detect' },
          { to: '/analytics', label: 'Analytics' },
          { to: '/history',   label: 'History' },
        ].map(l => (
          <Link
            key={l.to}
            to={l.to}
            style={{
              fontSize: '0.75rem',
              color: pathname === l.to ? '#a5b4fc' : '#334155',
              fontWeight: 500,
              transition: 'color 0.2s',
              textDecoration: 'none',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#94a3b8'}
            onMouseLeave={e => e.currentTarget.style.color = pathname === l.to ? '#a5b4fc' : '#334155'}
          >
            {l.label}
          </Link>
        ))}
      </div>

      {/* Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <div style={{
          width: 6, height: 6, borderRadius: '50%',
          background: '#6ee7b7',
          boxShadow: '0 0 6px #6ee7b7',
          animation: 'pulse-glow 2s infinite',
        }} />
        <span style={{ fontSize: '0.72rem', color: '#334155' }}>
          All systems operational
        </span>
      </div>
    </footer>
  );
};

export default Footer;

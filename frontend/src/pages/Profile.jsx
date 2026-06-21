import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';

// ── Inline icons ─────────────────────────────────────────────────────────────
const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    {d.split(' M').map((seg, i) => (
      <path key={i} d={i === 0 ? seg : `M${seg}`} />
    ))}
  </svg>
);

const getInitials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

const AVATAR_COLORS = [
  ['#6366f1','#8b5cf6'], ['#06b6d4','#6366f1'], ['#8b5cf6','#ec4899'],
  ['#f59e0b','#ef4444'], ['#10b981','#06b6d4'],
];
const avatarGradient = (name = '') => {
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return `linear-gradient(135deg, ${AVATAR_COLORS[idx][0]}, ${AVATAR_COLORS[idx][1]})`;
};

// ── Stat row ──────────────────────────────────────────────────────────────────
const StatRow = ({ label, value, color = '#a5b4fc' }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
    <span style={{ fontSize: '0.82rem', color: '#64748b' }}>{label}</span>
    <span style={{ fontSize: '0.85rem', fontWeight: 700, color }}>{value}</span>
  </div>
);

// ── Section card ──────────────────────────────────────────────────────────────
const Section = ({ title, children }) => (
  <div className="glass-card rounded-2xl" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
    <h3 style={{ margin: '0 0 1.1rem', fontSize: '0.82rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
      {title}
    </h3>
    {children}
  </div>
);

const Profile = () => {
  const { user, logout } = useAuth();
  const toast = useToast();

  // Load history stats from localStorage
  const history = (() => {
    try { return JSON.parse(localStorage.getItem('intent-history') || '[]'); } catch { return []; }
  })();

  const totalDetections = history.length;
  const avgConfidence  = history.length
    ? (history.reduce((s, h) => s + ((h.confidence > 1 ? h.confidence : h.confidence * 100)), 0) / history.length).toFixed(1)
    : '—';
  const topIntent = (() => {
    if (!history.length) return '—';
    const counts = {};
    history.forEach(h => { counts[h.intent] = (counts[h.intent] || 0) + 1; });
    return Object.entries(counts).sort((a,b) => b[1]-a[1])[0]?.[0]?.replace(/_/g,' ') || '—';
  })();

  const memberSince = 'Jun 2026'; // In a real app this would come from backend

  const [copyDone, setCopyDone] = useState(false);
  const handleCopyRole = () => {
    navigator.clipboard.writeText(user?.role || 'USER');
    setCopyDone(true);
    toast.info('Role copied to clipboard');
    setTimeout(() => setCopyDone(false), 2000);
  };

  return (
    <div className="page-content animate-fadeIn">

      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.3rem' }}>
          <div style={{
            width: 42, height: 42, borderRadius: '0.85rem',
            background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem',
            boxShadow: '0 4px 16px rgba(99,102,241,0.4)',
          }}>👤</div>
          <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#f1f5f9' }}>My Profile</h2>
        </div>
        <p style={{ margin: 0, fontSize: '0.8rem', color: '#475569' }}>Manage your account details and view activity statistics</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1rem', alignItems: 'start' }}>

        {/* ── Left: Avatar card ──────────────────────────────────────────── */}
        <div>
          <div className="glass-card rounded-2xl" style={{ padding: '2rem', textAlign: 'center', marginBottom: '1rem' }}>
            {/* Avatar */}
            <div style={{
              width: 90, height: 90, borderRadius: '50%',
              background: avatarGradient(user?.username),
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem', fontWeight: 800, color: '#fff',
              margin: '0 auto 1rem',
              boxShadow: '0 8px 32px rgba(99,102,241,0.4)',
              border: '3px solid rgba(99,102,241,0.4)',
            }}>
              {getInitials(user?.username)}
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f1f5f9', marginBottom: '0.25rem' }}>
              {user?.username}
            </div>
            <div style={{ marginBottom: '1.25rem' }}>
              <span style={{
                padding: '0.3rem 0.85rem', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 700,
                background: user?.role === 'ADMIN' ? 'rgba(239,68,68,0.15)' : 'rgba(99,102,241,0.15)',
                color: user?.role === 'ADMIN' ? '#f87171' : '#a5b4fc',
                border: user?.role === 'ADMIN' ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(99,102,241,0.3)',
              }}>
                {user?.role === 'ADMIN' ? '🛡️ Admin' : '👤 User'}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#475569', marginBottom: '1.5rem' }}>
              Member since {memberSince}
            </div>
            <button
              className="btn-ghost"
              onClick={handleCopyRole}
              style={{ width: '100%', justifyContent: 'center', fontSize: '0.8rem' }}
              id="profile-copy-role"
            >
              {copyDone ? '✓ Copied' : '📋 Copy Role'}
            </button>
          </div>

          {/* Quick stats */}
          <Section title="Activity Summary">
            <StatRow label="Total Detections" value={totalDetections} color="#a5b4fc" />
            <StatRow label="Avg Confidence"   value={totalDetections ? `${avgConfidence}%` : '—'} color="#67e8f9" />
            <StatRow label="Top Intent"        value={topIntent}       color="#86efac" />
            <StatRow label="Account Role"      value={user?.role}      color={user?.role === 'ADMIN' ? '#f87171' : '#a5b4fc'} />
          </Section>
        </div>

        {/* ── Right: Details ─────────────────────────────────────────────── */}
        <div>
          <Section title="Account Information">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {[
                { label: 'Username', value: user?.username, id: 'profile-username' },
                { label: 'Role',     value: user?.role,     id: 'profile-role' },
                { label: 'Auth Method', value: 'JWT / BCrypt', id: 'profile-auth' },
                { label: 'Status',   value: '✅ Active',    id: 'profile-status' },
              ].map(f => (
                <div key={f.id}>
                  <label className="form-label">{f.label}</label>
                  <div id={f.id} className="glass-input" style={{
                    pointerEvents: 'none', color: '#94a3b8', padding: '0.65rem 1rem',
                    borderRadius: '0.75rem', fontSize: '0.875rem', minHeight: 'auto',
                  }}>
                    {f.value}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Detection Breakdown">
            {history.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: '#475569', fontSize: '0.875rem' }}>
                No detections yet. <a href="/detect" style={{ color: '#a5b4fc' }}>Start detecting →</a>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {(() => {
                  const counts = {};
                  history.forEach(h => { counts[h.intent] = (counts[h.intent] || 0) + 1; });
                  return Object.entries(counts)
                    .sort((a,b) => b[1]-a[1])
                    .slice(0, 6)
                    .map(([intent, count]) => {
                      const pct = (count / history.length) * 100;
                      return (
                        <div key={intent}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{intent.replace(/_/g,' ')}</span>
                            <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700 }}>{count}</span>
                          </div>
                          <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 99, overflow: 'hidden' }}>
                            <div style={{
                              height: '100%', width: `${pct}%`, borderRadius: 99,
                              background: 'linear-gradient(90deg,#6366f1,#8b5cf6)',
                              transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
                            }} />
                          </div>
                        </div>
                      );
                    });
                })()}
              </div>
            )}
          </Section>

          <Section title="Recent Activity">
            {history.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1rem', color: '#475569', fontSize: '0.875rem' }}>
                No recent activity
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {history.slice(0, 5).map((h, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                    padding: '0.65rem 0.85rem', borderRadius: '0.75rem',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.04)',
                  }}>
                    <div style={{
                      width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                      background: '#6366f1',
                    }} />
                    <span style={{ flex: 1, fontSize: '0.8rem', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {h.input}
                    </span>
                    <span style={{
                      fontSize: '0.72rem', fontWeight: 700, padding: '0.2rem 0.55rem',
                      background: 'rgba(99,102,241,0.12)', color: '#a5b4fc',
                      borderRadius: '99px', flexShrink: 0,
                    }}>
                      {(h.intent || '').replace(/_/g,' ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Section>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          div[style*="grid-template-columns: 280px"] { grid-template-columns: 1fr !important; }
          div[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default Profile;

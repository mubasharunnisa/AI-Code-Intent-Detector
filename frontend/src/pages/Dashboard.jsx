import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// ── Mini icon SVG helper ──────────────────────────────────────────────────────
const Icon = ({ d, size = 18, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color || 'currentColor'} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

// Stat card data (static UI; real history length comes from localStorage)
const QUICK_ACTIONS = [
  {
    to: '/detect',
    icon: '🎯',
    label: 'Detect Intent',
    desc: 'Analyze a code request right now',
    color: '#6366f1',
    gradient: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.1))',
    border: 'rgba(99,102,241,0.3)',
    id: 'qa-detect',
  },
  {
    to: '/history',
    icon: '📋',
    label: 'View History',
    desc: 'Browse your past detections',
    color: '#06b6d4',
    gradient: 'linear-gradient(135deg, rgba(6,182,212,0.15), rgba(6,182,212,0.05))',
    border: 'rgba(6,182,212,0.25)',
    id: 'qa-history',
  },
];

const INTENT_CATEGORIES = [
  { label: 'Bug Fix',          icon: '🐛', color: '#f87171' },
  { label: 'Feature Request',  icon: '✨', color: '#a5b4fc' },
  { label: 'Code Review',      icon: '🔍', color: '#67e8f9' },
  { label: 'Documentation',    icon: '📝', color: '#fde047' },
  { label: 'Refactoring',      icon: '♻️',  color: '#c4b5fd' },
  { label: 'Testing',          icon: '✅', color: '#86efac' },
];

/**
 * Dashboard page — welcome card, stats, quick actions, and category overview.
 */
const Dashboard = () => {
  const { user } = useAuth();
  const [historyCount, setHistoryCount] = useState(0);
  const [recentItems, setRecentItems]   = useState([]);

  // Read history from localStorage (set by DetectIntent page)
  useEffect(() => {
    const stored = localStorage.getItem('intent-history');
    if (stored) {
      try {
        const arr = JSON.parse(stored);
        setHistoryCount(arr.length);
        setRecentItems(arr.slice(0, 3));
      } catch { /* ignore */ }
    }
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const StatCard = ({ icon, label, value, color, sub }) => (
    <div className="glass-card glass-card-lift rounded-2xl" style={{ padding: '1.25rem 1.5rem', flex: 1, minWidth: 160 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
        <div style={{ fontSize: '1.6rem' }}>{icon}</div>
        <div style={{
          padding: '0.2rem 0.6rem', borderRadius: '99px',
          background: `${color}18`, color, fontSize: '0.68rem', fontWeight: 700,
          border: `1px solid ${color}30`,
        }}>
          {sub}
        </div>
      </div>
      <div style={{ fontSize: '2rem', fontWeight: 800, color: '#f1f5f9', lineHeight: 1, marginBottom: '0.3rem' }}>
        {value}
      </div>
      <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>{label}</div>
    </div>
  );

  return (
    <div className="page-content animate-fadeIn">
      {/* ── Welcome banner ─────────────────────────────────────────── */}
      <div
        className="glass-card rounded-2xl"
        style={{
          padding: '2rem 2rem',
          marginBottom: '1.75rem',
          background: 'linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(139,92,246,0.08) 50%, rgba(6,182,212,0.06) 100%)',
          border: '1px solid rgba(99,102,241,0.2)',
          position: 'relative', overflow: 'hidden',
        }}
      >
        {/* Decorative glow */}
        <div style={{
          position: 'absolute', width: 260, height: 260, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)',
          top: -80, right: -60, pointerEvents: 'none',
        }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', position: 'relative' }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: '#6366f1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.4rem' }}>
              🤖 AI Code Intelligence
            </div>
            <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.65rem', fontWeight: 800, color: '#f1f5f9', letterSpacing: '-0.02em' }}>
              {greeting()}, <span className="gradient-text">{user?.username || 'there'}</span> 👋
            </h2>
            <p style={{ margin: 0, color: '#64748b', fontSize: '0.925rem', maxWidth: 440 }}>
              Ready to decode code requests? Paste any code-related query and let AI reveal its true intent.
            </p>
          </div>

          <Link to="/detect" className="btn-primary" id="dashboard-detect-cta" style={{ padding: '0.85rem 1.5rem', whiteSpace: 'nowrap' }}>
            🎯 Detect Intent Now
          </Link>
        </div>
      </div>

      {/* ── Stat cards ─────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
        <StatCard icon="🔬" label="Total Detections"  value={historyCount} color="#6366f1" sub="All time" />
        <StatCard icon="🧠" label="AI Model"           value="Active"        color="#06b6d4" sub="Online" />
        <StatCard icon="⚡" label="Avg Confidence"     value="~92%"          color="#8b5cf6" sub="High" />
        <StatCard icon="📅" label="Member Since"       value={new Date().getFullYear()} color="#f59e0b" sub={user?.role} />
      </div>

      {/* ── Quick Actions ──────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
        {QUICK_ACTIONS.map(qa => (
          <Link
            key={qa.to}
            to={qa.to}
            id={qa.id}
            className="glass-card glass-card-lift rounded-2xl"
            style={{
              padding: '1.5rem',
              background: qa.gradient,
              border: `1px solid ${qa.border}`,
              display: 'flex', alignItems: 'center', gap: '1rem',
              textDecoration: 'none',
            }}
          >
            <div style={{
              width: 48, height: 48, borderRadius: '0.85rem', flexShrink: 0,
              background: `${qa.color}22`,
              border: `1px solid ${qa.color}30`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.4rem',
            }}>
              {qa.icon}
            </div>
            <div>
              <div style={{ fontWeight: 700, color: '#f1f5f9', marginBottom: '0.25rem' }}>{qa.label}</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{qa.desc}</div>
            </div>
            <svg width={16} height={16} viewBox="0 0 24 24" fill="none"
              stroke="#475569" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
              style={{ marginLeft: 'auto', flexShrink: 0 }}>
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </Link>
        ))}
      </div>

      {/* ── Two columns: categories + recent history ───────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>

        {/* Intent Categories */}
        <div className="glass-card rounded-2xl" style={{ padding: '1.5rem' }}>
          <h3 style={{ margin: '0 0 1.1rem', fontSize: '0.925rem', fontWeight: 700, color: '#f1f5f9' }}>
            🏷️ Supported Intent Categories
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {INTENT_CATEGORIES.map(cat => (
              <div key={cat.label} style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.55rem 0.75rem', borderRadius: '0.65rem',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.05)',
              }}>
                <span style={{ fontSize: '1rem' }}>{cat.icon}</span>
                <span style={{ fontSize: '0.85rem', color: '#cbd5e1', flex: 1 }}>{cat.label}</span>
                <div style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: cat.color, flexShrink: 0,
                }} />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Detections */}
        <div className="glass-card rounded-2xl" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.1rem' }}>
            <h3 style={{ margin: 0, fontSize: '0.925rem', fontWeight: 700, color: '#f1f5f9' }}>
              🕒 Recent Detections
            </h3>
            {historyCount > 0 && (
              <Link to="/history" style={{ fontSize: '0.75rem', color: '#6366f1', fontWeight: 600 }}>
                View all →
              </Link>
            )}
          </div>

          {recentItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 0' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔍</div>
              <p style={{ margin: 0, fontSize: '0.85rem', color: '#475569' }}>
                No detections yet.<br />
                <Link to="/detect" style={{ color: '#6366f1' }}>Run your first analysis →</Link>
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {recentItems.map((item, i) => (
                <div key={i} style={{
                  padding: '0.7rem 0.85rem',
                  borderRadius: '0.65rem',
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid rgba(255,255,255,0.05)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.input}
                    </span>
                    <span style={{
                      padding: '0.15rem 0.5rem', borderRadius: '99px',
                      background: 'rgba(99,102,241,0.12)',
                      color: '#a5b4fc', fontSize: '0.68rem', fontWeight: 700,
                      whiteSpace: 'nowrap',
                    }}>
                      {item.intent}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;

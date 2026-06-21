import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line, Area, AreaChart,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { getAllLogs } from '../services/api';
import { formatConfidence } from '../components/IntentCard';
import Loader from '../components/Loader';

// ── Intent colour palette ────────────────────────────────────────────────────
const INTENT_COLORS = {
  BUG_FIX:          '#f87171',
  FEATURE_REQUEST:  '#a5b4fc',
  CODE_REVIEW:      '#67e8f9',
  DOCUMENTATION:    '#fde047',
  TESTING:          '#86efac',
  REFACTORING:      '#c4b5fd',
  DEPLOYMENT:       '#fdba74',
  CODE_GENERATION:  '#6ee7b7',
};
const DEFAULT_COLOR = '#64748b';
const intentColor = (key) => INTENT_COLORS[(key || '').toUpperCase()] || DEFAULT_COLOR;

// ── Custom tooltip ────────────────────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(99,102,241,0.3)',
      borderRadius: '0.75rem', padding: '0.75rem 1rem',
      backdropFilter: 'blur(12px)', fontSize: '0.82rem',
    }}>
      {label && <p style={{ margin: '0 0 0.3rem', color: '#94a3b8', fontWeight: 600 }}>{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ margin: 0, color: p.color || '#f1f5f9', fontWeight: 700 }}>
          {p.name}: {typeof p.value === 'number' && p.value <= 1
            ? `${(p.value * 100).toFixed(1)}%`
            : p.value}
        </p>
      ))}
    </div>
  );
};

// ── Stat tile ────────────────────────────────────────────────────────────────
const StatTile = ({ icon, label, value, sub, color = '#6366f1' }) => (
  <div className="glass-card glass-card-lift rounded-2xl" style={{ padding: '1.35rem 1.5rem', flex: 1, minWidth: 160 }}>
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
      <span style={{ fontSize: '1.5rem' }}>{icon}</span>
      <span style={{
        padding: '0.2rem 0.6rem', borderRadius: '99px',
        background: `${color}18`, color, fontSize: '0.68rem', fontWeight: 700,
        border: `1px solid ${color}30`,
      }}>{sub}</span>
    </div>
    <div style={{ fontSize: '2rem', fontWeight: 800, color: '#f1f5f9', lineHeight: 1, marginBottom: '0.3rem' }}>
      {value}
    </div>
    <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>{label}</div>
  </div>
);

// ── Section header ────────────────────────────────────────────────────────────
const SectionHeader = ({ icon, title, sub }) => (
  <div style={{ marginBottom: '1rem' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
      <span>{icon}</span>
      <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#f1f5f9' }}>{title}</h3>
    </div>
    {sub && <p style={{ margin: 0, fontSize: '0.75rem', color: '#475569' }}>{sub}</p>}
  </div>
);

// ── Main component ────────────────────────────────────────────────────────────
const Analytics = () => {
  const { user, isAdmin } = useAuth();
  const [logs,    setLogs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [source,  setSource]  = useState('local'); // 'local' | 'server'

  /* ── Load data ─────────────────────────────────────────────────────────── */
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError('');

      if (isAdmin) {
        // Admins get ALL server-side logs
        try {
          const data = await getAllLogs();
          // Normalise field names
          const normalised = (Array.isArray(data) ? data : []).map(l => ({
            intent:     (l.predictedIntent || l.intent || 'UNKNOWN').toUpperCase(),
            confidence: l.confidenceScore ?? l.confidence ?? 0,
            input:      l.inputText || l.input || '',
            username:   l.username || 'unknown',
            timestamp:  l.createdAt || l.timestamp || new Date().toISOString(),
          }));
          setLogs(normalised);
          setSource('server');
        } catch (err) {
          setError(err.response?.status === 403
            ? 'Access denied.'
            : 'Could not fetch server logs. Showing local history instead.');
          loadLocal();
        }
      } else {
        loadLocal();
      }
      setLoading(false);
    };

    const loadLocal = () => {
      try {
        const raw = JSON.parse(localStorage.getItem('intent-history') || '[]');
        setLogs(raw.map(h => ({
          intent:     (h.intent || 'UNKNOWN').toUpperCase(),
          confidence: h.confidence ?? 0,
          input:      h.input || '',
          username:   user?.username || 'me',
          timestamp:  h.timestamp || new Date().toISOString(),
        })));
        setSource('local');
      } catch {
        setLogs([]);
      }
    };

    loadData();
  }, [isAdmin]);

  /* ── Derived analytics data ────────────────────────────────────────────── */

  // 1. Intent distribution (pie chart)
  const intentDist = useMemo(() => {
    const counts = {};
    logs.forEach(l => { counts[l.intent] = (counts[l.intent] || 0) + 1; });
    return Object.entries(counts)
      .map(([name, value]) => ({ name: name.replace(/_/g, ' '), raw: name, value }))
      .sort((a, b) => b.value - a.value);
  }, [logs]);

  // 2. Confidence over time (line chart — last 20 entries)
  const confidenceTrend = useMemo(() => {
    return [...logs]
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
      .slice(-20)
      .map((l, i) => ({
        index: i + 1,
        confidence: parseFloat((l.confidence > 1 ? l.confidence : l.confidence * 100).toFixed(1)),
        intent: l.intent.replace(/_/g, ' '),
      }));
  }, [logs]);

  // 3. Top intents bar chart
  const topIntents = useMemo(() =>
    intentDist.slice(0, 6).map(d => ({
      intent: d.name,
      count: d.value,
      pct: logs.length ? ((d.value / logs.length) * 100).toFixed(1) : 0,
    })),
  [intentDist, logs]);

  // 4. User activity (admin only)
  const userActivity = useMemo(() => {
    if (!isAdmin) return [];
    const counts = {};
    logs.forEach(l => { counts[l.username] = (counts[l.username] || 0) + 1; });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [logs, isAdmin]);

  // 5. Summary stats
  const stats = useMemo(() => {
    const avgConf = logs.length
      ? logs.reduce((s, l) => s + (l.confidence > 1 ? l.confidence : l.confidence * 100), 0) / logs.length
      : 0;
    const topIntent = intentDist[0]?.name || '—';
    const uniqueUsers = new Set(logs.map(l => l.username)).size;
    return { total: logs.length, avgConf, topIntent, uniqueUsers };
  }, [logs, intentDist]);

  /* ── Render ────────────────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="page-content animate-fadeIn" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
        <Loader size="lg" label="Loading analytics data…" />
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="page-content animate-fadeIn">
        <div className="glass-card rounded-2xl" style={{ padding: '4rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📊</div>
          <h2 style={{ margin: '0 0 0.5rem', color: '#f1f5f9' }}>No data yet</h2>
          <p style={{ margin: '0 0 1.5rem', color: '#475569', fontSize: '0.875rem' }}>
            Run some intent detections to populate your analytics dashboard.
          </p>
          <Link to="/detect" className="btn-primary" id="analytics-detect-cta">
            🎯 Start Detecting
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content animate-fadeIn">

      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.3rem' }}>
            <div style={{
              width: 42, height: 42, borderRadius: '0.85rem',
              background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem',
              boxShadow: '0 4px 16px rgba(99,102,241,0.4)',
            }}>📊</div>
            <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#f1f5f9' }}>
              Analytics Dashboard
            </h2>
          </div>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#475569' }}>
            {source === 'server'
              ? `All server logs · ${stats.total} total detections`
              : `Your local history · ${stats.total} detection${stats.total !== 1 ? 's' : ''}`}
          </p>
        </div>

        {/* Source badge */}
        <div style={{
          padding: '0.35rem 0.85rem', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 700,
          background: source === 'server' ? 'rgba(99,102,241,0.15)' : 'rgba(6,182,212,0.15)',
          color: source === 'server' ? '#a5b4fc' : '#67e8f9',
          border: source === 'server' ? '1px solid rgba(99,102,241,0.3)' : '1px solid rgba(6,182,212,0.3)',
        }}>
          {source === 'server' ? '🗄️ Server Data' : '💾 Local Data'}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div role="alert" style={{
          padding: '0.75rem 1rem', marginBottom: '1.25rem',
          background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)',
          borderRadius: '0.75rem', color: '#fcd34d', fontSize: '0.85rem',
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* ── Stat tiles ─────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <StatTile icon="🔬" label="Total Detections"  value={stats.total}                          sub="All time"  color="#6366f1" />
        <StatTile icon="🎯" label="Avg Confidence"    value={`${stats.avgConf.toFixed(1)}%`}       sub="Score"     color="#06b6d4" />
        <StatTile icon="🏆" label="Top Intent"        value={stats.topIntent}                      sub="Most freq" color="#8b5cf6" />
        {isAdmin && <StatTile icon="👥" label="Active Users"   value={stats.uniqueUsers}            sub="Unique"    color="#f59e0b" />}
        <StatTile icon="📈" label="Intent Types"      value={intentDist.length}                    sub="Detected"  color="#10b981" />
      </div>

      {/* ── Row 1: Donut + Confidence trend ─────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '1rem', marginBottom: '1rem' }}>

        {/* Intent distribution — donut */}
        <div className="glass-card rounded-2xl" style={{ padding: '1.5rem' }}>
          <SectionHeader icon="🍩" title="Intent Distribution" sub={`${stats.total} total detections`} />
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={intentDist}
                cx="50%" cy="50%"
                innerRadius={65} outerRadius={100}
                paddingAngle={3}
                dataKey="value"
              >
                {intentDist.map((entry, i) => (
                  <Cell key={i} fill={intentColor(entry.raw)} stroke="rgba(0,0,0,0.3)" strokeWidth={1} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
              <Legend
                formatter={(value) => (
                  <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>{value}</span>
                )}
                iconType="circle" iconSize={8}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Confidence over time — area */}
        <div className="glass-card rounded-2xl" style={{ padding: '1.5rem' }}>
          <SectionHeader icon="📈" title="Confidence Trend" sub="Last 20 detections (%) " />
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={confidenceTrend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="confGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="index" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false}
                tickFormatter={v => `${v}%`} />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone" dataKey="confidence" name="Confidence"
                stroke="#6366f1" strokeWidth={2}
                fill="url(#confGrad)" dot={{ fill: '#6366f1', r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#a5b4fc' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Row 2: Bar chart + User activity ────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: isAdmin ? '1.5fr 1fr' : '1fr', gap: '1rem', marginBottom: '1rem' }}>

        {/* Top intents — horizontal bars */}
        <div className="glass-card rounded-2xl" style={{ padding: '1.5rem' }}>
          <SectionHeader icon="📊" title="Intent Breakdown" sub="Count per category" />
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={topIntents} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="intent" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={110} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="count" name="Detections" radius={[0, 6, 6, 0]} maxBarSize={20}>
                {topIntents.map((entry, i) => (
                  <Cell key={i} fill={intentColor(entry.intent.replace(/ /g, '_'))} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* User activity (admin only) */}
        {isAdmin && (
          <div className="glass-card rounded-2xl" style={{ padding: '1.5rem' }}>
            <SectionHeader icon="👥" title="User Activity" sub="Detections per user" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.5rem' }}>
              {userActivity.map((u, i) => {
                const maxCount = userActivity[0]?.count || 1;
                const pct = (u.count / maxCount) * 100;
                return (
                  <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ fontSize: '0.82rem', color: '#94a3b8', fontWeight: 500 }}>{u.name}</span>
                      <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700 }}>{u.count}</span>
                    </div>
                    <div style={{ height: 5, background: 'rgba(255,255,255,0.06)', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${pct}%`, borderRadius: 99,
                        background: `linear-gradient(90deg, #6366f1, #8b5cf6)`,
                        transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ── Row 3: Intent legend ─────────────────────────────────────────────── */}
      <div className="glass-card rounded-2xl" style={{ padding: '1.25rem 1.5rem' }}>
        <SectionHeader icon="🏷️" title="Intent Categories" sub="All detected intent types" />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
          {intentDist.map((d, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.45rem 0.9rem', borderRadius: '99px',
              background: `${intentColor(d.raw)}15`,
              border: `1px solid ${intentColor(d.raw)}30`,
            }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: intentColor(d.raw), flexShrink: 0 }} />
              <span style={{ fontSize: '0.8rem', color: '#cbd5e1', fontWeight: 500 }}>{d.name}</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: intentColor(d.raw) }}>
                {logs.length ? ((d.value / logs.length) * 100).toFixed(0) : 0}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Responsive */}
      <style>{`
        @media (max-width: 900px) {
          div[style*="grid-template-columns: 1fr 1.6fr"] { grid-template-columns: 1fr !important; }
          div[style*="grid-template-columns: 1.5fr 1fr"] { grid-template-columns: 1fr !important; }
          div[style*="grid-template-columns: 1fr"]        { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default Analytics;

import React, { useState, useEffect, useMemo } from 'react';
import { getAllLogs } from '../services/api';
import { getIntentMeta, formatConfidence, formatDate } from '../components/IntentCard';
import Loader from '../components/Loader';

const RefreshIcon = () => (
  <svg width={15} height={15} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

const SearchIcon = () => (
  <svg width={15} height={15} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const PAGE_SIZE = 15;

/**
 * Admin page — fetches all prediction logs from /admin/logs,
 * displays in a searchable, filterable, paginated data table.
 */
const Admin = () => {
  const [logs, setLogs]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState('All');
  const [page, setPage]         = useState(1);
  const [lastFetch, setLastFetch] = useState(null);

  const fetchLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllLogs();
      setLogs(Array.isArray(data) ? data : []);
      setLastFetch(new Date());
    } catch (err) {
      setError(
        err.response?.status === 403
          ? 'Access denied. Admin privileges required.'
          : err.response?.data?.message ||
            'Failed to load logs. Ensure the backend is running on port 8083.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(); }, []);

  // Get unique intent values for filter
  const intentOptions = useMemo(() => {
    const set = new Set(logs.map(l => (l.intent || l.predictedIntent || '').toUpperCase()).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [logs]);

  // Processed + filtered logs
  const processed = useMemo(() => {
    let arr = [...logs];
    const intentField = l => l.intent || l.predictedIntent || '';
    if (filter !== 'All') arr = arr.filter(l => intentField(l).toUpperCase() === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      arr = arr.filter(l =>
        (l.input || l.inputText || '').toLowerCase().includes(q) ||
        intentField(l).toLowerCase().includes(q) ||
        (l.username || '').toLowerCase().includes(q)
      );
    }
    return arr;
  }, [logs, filter, search]);

  const totalPages = Math.ceil(processed.length / PAGE_SIZE);
  const paged = processed.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Summary stats
  const stats = useMemo(() => {
    const intentCounts = {};
    logs.forEach(l => {
      const key = (l.intent || l.predictedIntent || 'Unknown').toUpperCase();
      intentCounts[key] = (intentCounts[key] || 0) + 1;
    });
    const topIntent = Object.entries(intentCounts).sort((a,b) => b[1]-a[1])[0];
    const avgConf = logs.length
      ? (logs.reduce((s, l) => s + (l.confidence ?? l.confidenceScore ?? 0), 0) / logs.length)
      : 0;
    return {
      total: logs.length,
      topIntent: topIntent ? topIntent[0] : '—',
      avgConf: avgConf > 1 ? avgConf : avgConf * 100,
    };
  }, [logs]);

  return (
    <div className="page-content animate-fadeIn">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.3rem' }}>
            <span style={{
              padding: '0.2rem 0.65rem', borderRadius: '99px', fontSize: '0.68rem', fontWeight: 700,
              background: 'rgba(99,102,241,0.15)', color: '#a5b4fc',
              border: '1px solid rgba(99,102,241,0.25)',
              textTransform: 'uppercase', letterSpacing: '0.06em',
            }}>Admin</span>
          </div>
          <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.25rem', fontWeight: 800, color: '#f1f5f9' }}>
            All Prediction Logs
          </h2>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#475569' }}>
            {lastFetch ? `Last updated ${formatDate(lastFetch.toISOString())}` : 'Loading logs from server…'}
          </p>
        </div>
        <button className="btn-ghost" onClick={fetchLogs} disabled={loading} id="admin-refresh-btn">
          <RefreshIcon />
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {/* ── Stat tiles ─────────────────────────────────────────────── */}
      {!loading && !error && (
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {[
            { icon: '📊', label: 'Total Logs',     value: stats.total,                  color: '#6366f1' },
            { icon: '🏆', label: 'Top Intent',      value: stats.topIntent.replace('_',' '), color: '#8b5cf6' },
            { icon: '🎯', label: 'Avg Confidence',  value: `${stats.avgConf.toFixed(1)}%`,  color: '#06b6d4' },
          ].map(s => (
            <div key={s.label} className="glass-card glass-card-lift rounded-2xl"
              style={{ padding: '1.1rem 1.4rem', flex: 1, minWidth: 160 }}>
              <div style={{ fontSize: '1.4rem', marginBottom: '0.4rem' }}>{s.icon}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f1f5f9' }}>{s.value}</div>
              <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.15rem' }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* ── Loading state ───────────────────────────────────────────── */}
      {loading && (
        <div className="glass-card rounded-2xl" style={{ padding: '3rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <Loader size="lg" label="Loading logs from server…" />
        </div>
      )}

      {/* ── Error state ─────────────────────────────────────────────── */}
      {error && !loading && (
        <div role="alert" className="glass-card rounded-2xl" style={{ padding: '2rem', textAlign: 'center', borderColor: 'rgba(239,68,68,0.2)' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔒</div>
          <p style={{ color: '#fca5a5', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>
          <button className="btn-primary" onClick={fetchLogs} id="admin-retry-btn">Retry</button>
        </div>
      )}

      {/* ── Filters ─────────────────────────────────────────────────── */}
      {!loading && !error && (
        <>
          <div className="glass-card rounded-2xl" style={{ padding: '1rem 1.25rem', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
                <span style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#475569', pointerEvents: 'none' }}>
                  <SearchIcon />
                </span>
                <input
                  id="admin-search"
                  className="glass-input"
                  type="search"
                  placeholder="Search input, intent or user…"
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1); }}
                  style={{ paddingLeft: '2.2rem' }}
                />
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                {intentOptions.map(f => (
                  <button
                    key={f}
                    onClick={() => { setFilter(f); setPage(1); }}
                    style={{
                      padding: '0.35rem 0.75rem', borderRadius: '99px',
                      border: filter === f ? '1px solid rgba(99,102,241,0.5)' : '1px solid rgba(255,255,255,0.07)',
                      background: filter === f ? 'rgba(99,102,241,0.18)' : 'rgba(255,255,255,0.03)',
                      color: filter === f ? '#a5b4fc' : '#64748b',
                      fontSize: '0.73rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                    }}
                    id={`admin-filter-${f.toLowerCase()}`}
                  >
                    {f === 'All' ? 'All' : f.replace('_',' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ── Table ────────────────────────────────────────────────── */}
          {paged.length === 0 ? (
            <div className="glass-card rounded-2xl" style={{ padding: '3rem', textAlign: 'center' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🗂️</div>
              <h3 style={{ margin: '0 0 0.5rem', color: '#f1f5f9' }}>No logs found</h3>
              <p style={{ margin: 0, color: '#475569', fontSize: '0.875rem' }}>
                {logs.length === 0 ? 'No prediction logs on the server yet.' : 'Try adjusting your filters.'}
              </p>
            </div>
          ) : (
            <div className="glass-card rounded-2xl" style={{ overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table" aria-label="All prediction logs">
                  <thead>
                    <tr>
                      <th style={{ width: 44 }}>#</th>
                      <th>Input / Request</th>
                      <th>Intent</th>
                      <th style={{ minWidth: 140 }}>Confidence</th>
                      <th>User</th>
                      <th style={{ minWidth: 160 }}>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map((log, i) => {
                      const intent   = log.intent || log.predictedIntent || '—';
                      const conf     = log.confidence ?? log.confidenceScore ?? null;
                      const inputTxt = log.input || log.inputText || '—';
                      const ts       = log.createdAt || log.timestamp || '';
                      const meta     = getIntentMeta(intent);
                      const pct      = conf !== null ? (conf > 1 ? conf : conf * 100) : null;
                      const confColor= pct === null ? '#475569' : pct >= 80 ? '#6ee7b7' : pct >= 50 ? '#fde047' : '#f87171';
                      const globalN  = (page - 1) * PAGE_SIZE + i + 1;

                      return (
                        <tr key={log.id || ts + i} className="animate-fadeIn">
                          <td style={{ color: '#334155', fontSize: '0.72rem', fontWeight: 600 }}>{globalN}</td>
                          <td className="truncate-cell" title={inputTxt} style={{ color: '#94a3b8', maxWidth: 280 }}>
                            {inputTxt}
                          </td>
                          <td>
                            <span className={`intent-badge ${meta.cls}`}>
                              {meta.icon} {meta.label}
                            </span>
                          </td>
                          <td>
                            {pct !== null ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ flex: 1, height: 4, background: 'rgba(255,255,255,0.07)', borderRadius: 99, overflow: 'hidden' }}>
                                  <div style={{ height: '100%', width: `${Math.min(pct,100)}%`, background: confColor, borderRadius: 99 }} />
                                </div>
                                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: confColor, minWidth: 36 }}>
                                  {formatConfidence(conf)}
                                </span>
                              </div>
                            ) : <span style={{ color: '#334155' }}>—</span>}
                          </td>
                          <td style={{ color: '#64748b', fontSize: '0.8rem' }}>
                            {log.username || log.user || '—'}
                          </td>
                          <td style={{ color: '#475569', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                            {ts ? formatDate(ts) : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div style={{ padding: '0.85rem 1rem', borderTop: '1px solid rgba(255,255,255,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.78rem', color: '#475569' }}>
                    Page {page} of {totalPages} · {processed.length} results
                  </span>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => i + 1).map(p => (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        style={{
                          width: 30, height: 30, borderRadius: '0.5rem',
                          border: p === page ? '1px solid rgba(99,102,241,0.5)' : '1px solid rgba(255,255,255,0.07)',
                          background: p === page ? 'rgba(99,102,241,0.2)' : 'transparent',
                          color: p === page ? '#a5b4fc' : '#64748b',
                          fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer',
                        }}
                        id={`admin-page-${p}`}
                        aria-current={p === page ? 'page' : undefined}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Admin;

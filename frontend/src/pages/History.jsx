import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getIntentMeta, formatConfidence, formatDate } from '../components/IntentCard';

const TrashIcon = () => (
  <svg width={15} height={15} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);

const SearchIcon = () => (
  <svg width={15} height={15} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const INTENTS_LIST = [
  'All', 'BUG_FIX', 'FEATURE_REQUEST', 'CODE_REVIEW',
  'DOCUMENTATION', 'TESTING', 'REFACTORING', 'DEPLOYMENT',
];

const PAGE_SIZE = 10;

/**
 * History page — paginated, filterable, and searchable detection history from localStorage.
 */
const History = () => {
  const [history, setHistory]   = useState([]);
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState('All');
  const [page, setPage]         = useState(1);
  const [sortDir, setSortDir]   = useState('desc'); // 'asc' | 'desc'

  // Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('intent-history');
    if (stored) {
      try { setHistory(JSON.parse(stored)); } catch { /* ignore */ }
    }
  }, []);

  // Derived filtered + searched + sorted list
  const processed = useMemo(() => {
    let arr = [...history];
    if (filter !== 'All') arr = arr.filter(h => h.intent?.toUpperCase() === filter);
    if (search.trim())    arr = arr.filter(h =>
      h.input?.toLowerCase().includes(search.toLowerCase()) ||
      h.intent?.toLowerCase().includes(search.toLowerCase())
    );
    arr.sort((a, b) => {
      const ta = new Date(a.timestamp).getTime();
      const tb = new Date(b.timestamp).getTime();
      return sortDir === 'desc' ? tb - ta : ta - tb;
    });
    return arr;
  }, [history, filter, search, sortDir]);

  const totalPages = Math.ceil(processed.length / PAGE_SIZE);
  const paged = processed.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleClearAll = () => {
    if (window.confirm('Clear all detection history?')) {
      localStorage.removeItem('intent-history');
      setHistory([]);
      setPage(1);
    }
  };

  const handleDeleteOne = (index) => {
    const globalIndex = (page - 1) * PAGE_SIZE + index;
    const updated = [...history];
    // find and remove by timestamp match
    const targetTs = paged[index].timestamp;
    const realIdx  = updated.findIndex(h => h.timestamp === targetTs);
    if (realIdx !== -1) updated.splice(realIdx, 1);
    localStorage.setItem('intent-history', JSON.stringify(updated));
    setHistory(updated);
    if (page > Math.ceil(updated.length / PAGE_SIZE)) setPage(p => Math.max(1, p - 1));
  };

  const ConfidenceBar = ({ confidence }) => {
    const pct = confidence > 1 ? confidence : (confidence ?? 0) * 100;
    const color = pct >= 80 ? '#6ee7b7' : pct >= 50 ? '#fde047' : '#f87171';
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <div style={{ flex: 1, height: 4, background: 'rgba(255,255,255,0.07)', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${Math.min(pct,100)}%`, background: color, borderRadius: 99, transition: 'width 0.5s' }} />
        </div>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color, minWidth: 36 }}>
          {formatConfidence(confidence)}
        </span>
      </div>
    );
  };

  return (
    <div className="page-content animate-fadeIn">
      {/* ── Header row ─────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.25rem', fontWeight: 800, color: '#f1f5f9' }}>
            Detection History
          </h2>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#475569' }}>
            {history.length} total record{history.length !== 1 ? 's' : ''} · stored locally
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
          {history.length > 0 && (
            <button className="btn-danger" onClick={handleClearAll} id="history-clear-btn">
              <TrashIcon /> Clear All
            </button>
          )}
          <Link to="/detect" className="btn-primary" id="history-detect-btn" style={{ padding: '0.6rem 1.1rem' }}>
            + New Detection
          </Link>
        </div>
      </div>

      {/* ── Filters bar ────────────────────────────────────────────── */}
      <div className="glass-card rounded-2xl" style={{ padding: '1rem 1.25rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <span style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#475569', pointerEvents: 'none' }}>
              <SearchIcon />
            </span>
            <input
              id="history-search"
              className="glass-input"
              type="search"
              placeholder="Search input or intent…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              style={{ paddingLeft: '2.2rem', paddingRight: '0.85rem' }}
            />
          </div>

          {/* Intent filter chips */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
            {INTENTS_LIST.slice(0, 5).map(f => (
              <button
                key={f}
                onClick={() => { setFilter(f); setPage(1); }}
                style={{
                  padding: '0.35rem 0.8rem', borderRadius: '99px',
                  border: filter === f ? '1px solid rgba(99,102,241,0.5)' : '1px solid rgba(255,255,255,0.07)',
                  background: filter === f ? 'rgba(99,102,241,0.18)' : 'rgba(255,255,255,0.03)',
                  color: filter === f ? '#a5b4fc' : '#64748b',
                  fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                id={`filter-${f.toLowerCase()}`}
              >
                {f === 'All' ? 'All' : f.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* Sort toggle */}
          <button
            className="btn-ghost"
            onClick={() => setSortDir(d => d === 'desc' ? 'asc' : 'desc')}
            style={{ fontSize: '0.78rem', padding: '0.4rem 0.75rem' }}
            id="history-sort-btn"
            aria-label="Toggle sort order"
          >
            {sortDir === 'desc' ? '↓ Newest' : '↑ Oldest'}
          </button>
        </div>
      </div>

      {/* ── Table ──────────────────────────────────────────────────── */}
      {paged.length === 0 ? (
        <div className="glass-card rounded-2xl" style={{ padding: '3rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🗂️</div>
          <h3 style={{ margin: '0 0 0.5rem', color: '#f1f5f9', fontWeight: 700 }}>No records found</h3>
          <p style={{ margin: '0 0 1.25rem', color: '#475569', fontSize: '0.875rem' }}>
            {history.length === 0
              ? 'Start detecting intents to build your history.'
              : 'No results match your current filters.'}
          </p>
          <Link to="/detect" className="btn-primary" id="history-empty-cta">
            🎯 Detect Now
          </Link>
        </div>
      ) : (
        <div className="glass-card rounded-2xl" style={{ overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table" aria-label="Detection history">
              <thead>
                <tr>
                  <th style={{ width: 36 }}>#</th>
                  <th>Input</th>
                  <th>Intent</th>
                  <th style={{ minWidth: 150 }}>Confidence</th>
                  <th style={{ minWidth: 160 }}>Date &amp; Time</th>
                  <th style={{ width: 48 }} />
                </tr>
              </thead>
              <tbody>
                {paged.map((item, i) => {
                  const meta = getIntentMeta(item.intent);
                  const globalNum = (page - 1) * PAGE_SIZE + i + 1;
                  return (
                    <tr key={item.timestamp + i} className="animate-fadeIn">
                      <td style={{ color: '#334155', fontSize: '0.75rem', fontWeight: 600 }}>
                        {globalNum}
                      </td>
                      <td className="truncate-cell" style={{ maxWidth: 260, color: '#94a3b8' }} title={item.input}>
                        {item.input}
                      </td>
                      <td>
                        <span className={`intent-badge ${meta.cls}`}>
                          {meta.icon} {meta.label}
                        </span>
                      </td>
                      <td><ConfidenceBar confidence={item.confidence} /></td>
                      <td style={{ color: '#475569', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                        {formatDate(item.timestamp)}
                      </td>
                      <td>
                        <button
                          className="btn-danger"
                          onClick={() => handleDeleteOne(i)}
                          style={{ padding: '0.3rem 0.5rem', fontSize: '0.75rem', minWidth: 'unset' }}
                          aria-label="Delete record"
                          id={`delete-row-${globalNum}`}
                        >
                          <TrashIcon />
                        </button>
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
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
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
                    id={`page-btn-${p}`}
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
    </div>
  );
};

export default History;

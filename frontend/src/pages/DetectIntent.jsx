import React, { useState, useRef } from 'react';
import { detectIntent } from '../services/api';
import { useToast } from '../context/ToastContext';
import IntentCard from '../components/IntentCard';
import Loader from '../components/Loader';

const SAMPLE_PROMPTS = [
  'Fix the null pointer exception in the user login flow',
  'Add dark mode support to the settings panel',
  'Review my authentication middleware for security issues',
  'Write unit tests for the payment service',
  'Refactor the database connection pool logic',
  'Update API documentation with new endpoint schemas',
  'Deploy the microservice to production Kubernetes cluster',
];

const counterColor = (len) =>
  len > 900 ? '#f87171' : len > 600 ? '#fde047' : '#475569';

const DetectIntent = () => {
  const [input, setInput]     = useState('');
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const textareaRef           = useRef(null);
  const toast                 = useToast();

  const saveToHistory = (entry) => {
    try {
      const existing = JSON.parse(localStorage.getItem('intent-history') || '[]');
      const updated  = [entry, ...existing].slice(0, 100);
      localStorage.setItem('intent-history', JSON.stringify(updated));
    } catch { /* ignore */ }
  };

  const handleDetect = async () => {
    const trimmed = input.trim();
    if (!trimmed) {
      setError('Please enter a code request before detecting.');
      textareaRef.current?.focus();
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await detectIntent(trimmed);
      const entry = {
        input:      trimmed,
        intent:     data.intent,
        confidence: data.confidence,
        timestamp:  new Date().toISOString(),
      };
      setResult(entry);
      saveToHistory(entry);
      toast.success(
        `Detected as "${data.intent.replace(/_/g,' ')}" · ${(data.confidence * 100).toFixed(1)}% confidence`,
        '🎯 Intent Detected'
      );
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Detection failed. Make sure the backend is running on port 8083.';
      setError(msg);
      toast.error(msg, 'Detection Failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSample = (prompt) => {
    setInput(prompt);
    setResult(null);
    setError('');
    textareaRef.current?.focus();
    toast.info('Sample prompt loaded — click Detect to analyze.', 'Prompt Loaded');
  };

  const handleClear = () => {
    setInput('');
    setResult(null);
    setError('');
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleDetect();
    }
  };

  return (
    <div className="page-content animate-fadeIn">
      {/* ── Page header ─────────────────────────────────────────────── */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
          <div style={{
            width: 42, height: 42, borderRadius: '0.85rem',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.2rem',
            boxShadow: '0 4px 16px rgba(99,102,241,0.4)',
          }}>
            🎯
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#f1f5f9' }}>
              Intent Detection
            </h2>
            <p style={{ margin: 0, fontSize: '0.8rem', color: '#475569' }}>
              Powered by AI · Press{' '}
              <kbd style={{
                background: 'rgba(255,255,255,0.07)', padding: '0.1rem 0.35rem',
                borderRadius: 4, fontSize: '0.72rem', border: '1px solid rgba(255,255,255,0.12)',
              }}>Ctrl+Enter</kbd>{' '}to detect
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 240px', gap: '1.5rem', alignItems: 'start' }}>
        {/* ── Input panel ─────────────────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="glass-card rounded-2xl" style={{ padding: '1.25rem' }}>
            <label htmlFor="intent-input" className="form-label" style={{ marginBottom: '0.65rem' }}>
              Code Request / Query
            </label>
            <textarea
              ref={textareaRef}
              id="intent-input"
              className="glass-input code-textarea"
              placeholder="e.g. Fix the null pointer exception in the login service…"
              value={input}
              onChange={e => { setInput(e.target.value); setError(''); setResult(null); }}
              onKeyDown={handleKeyDown}
              rows={7}
              maxLength={1000}
              disabled={loading}
              aria-label="Code request input"
              style={{ borderRadius: '0.75rem', minHeight: 170 }}
            />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.65rem' }}>
              <span style={{ fontSize: '0.72rem', color: counterColor(input.length) }}>
                {input.length} / 1000
              </span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {input && (
                  <button className="btn-ghost" onClick={handleClear}
                    style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }} id="detect-clear-btn">
                    Clear
                  </button>
                )}
                <button
                  id="detect-submit-btn"
                  className="btn-primary animate-pulse-glow"
                  onClick={handleDetect}
                  disabled={loading || !input.trim()}
                  style={{ minWidth: 140 }}
                >
                  {loading
                    ? <><Loader size="sm" /> Analyzing…</>
                    : '🔍 Detect Intent'
                  }
                </button>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div role="alert" className="animate-fadeInUp" style={{
              padding: '0.85rem 1rem',
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: '0.85rem', color: '#fca5a5', fontSize: '0.875rem',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}>
              ⚠️ {error}
            </div>
          )}

          {/* Loading skeleton */}
          {loading && (
            <div className="glass-card rounded-2xl shimmer" style={{ height: 220 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '0.75rem' }}>
                <Loader size="lg" />
                <p style={{ margin: 0, fontSize: '0.875rem', color: '#475569' }}>
                  AI is analyzing your request…
                </p>
              </div>
            </div>
          )}

          {/* Result card */}
          {result && !loading && (
            <IntentCard
              intent={result.intent}
              confidence={result.confidence}
              input={result.input}
              timestamp={result.timestamp}
              animate
            />
          )}
        </div>

        {/* ── Sample prompts sidebar ───────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="glass-card rounded-2xl" style={{ padding: '1.1rem' }}>
            <h3 style={{ margin: '0 0 0.85rem', fontSize: '0.8rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
              💡 Sample Prompts
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {SAMPLE_PROMPTS.map((p, i) => (
                <button
                  key={i}
                  className="btn-ghost"
                  onClick={() => handleSample(p)}
                  style={{
                    textAlign: 'left', fontSize: '0.78rem', padding: '0.55rem 0.7rem',
                    lineHeight: 1.45, whiteSpace: 'normal', height: 'auto', color: '#94a3b8',
                  }}
                  id={`sample-prompt-${i}`}
                  aria-label={`Use sample: ${p}`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-2xl" style={{ padding: '1.1rem' }}>
            <h3 style={{ margin: '0 0 0.7rem', fontSize: '0.8rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
              🛠️ Tips
            </h3>
            {[
              'Be specific about what you want to achieve',
              'Include context about the affected component',
              'Mention technologies when relevant',
            ].map((tip, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.45rem', alignItems: 'flex-start' }}>
                <span style={{ color: '#6366f1', fontSize: '0.85rem', marginTop: 1 }}>•</span>
                <span style={{ fontSize: '0.77rem', color: '#64748b', lineHeight: 1.5 }}>{tip}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          div[style*="grid-template-columns: minmax"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default DetectIntent;

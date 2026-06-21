import React from 'react';

/**
 * IntentCard — renders intent detection results in a glassmorphic card.
 *
 * Props:
 *   intent:     string  — predicted intent label (e.g. "BUG_FIX")
 *   confidence: number  — 0–1 confidence score
 *   input:      string  — the original user input
 *   timestamp:  string  — ISO date string or display string
 *   animate:    boolean — whether to play entrance animation
 */

// Map intent keys to human-readable labels and icons
const INTENT_META = {
  BUG_FIX:          { label: 'Bug Fix',          icon: '🐛', cls: 'intent-bug_fix' },
  FEATURE_REQUEST:  { label: 'Feature Request',  icon: '✨', cls: 'intent-feature_request' },
  CODE_REVIEW:      { label: 'Code Review',       icon: '🔍', cls: 'intent-code_review' },
  DOCUMENTATION:    { label: 'Documentation',     icon: '📝', cls: 'intent-documentation' },
  TESTING:          { label: 'Testing',           icon: '✅', cls: 'intent-testing' },
  REFACTORING:      { label: 'Refactoring',       icon: '♻️', cls: 'intent-refactoring' },
  DEPLOYMENT:       { label: 'Deployment',        icon: '🚀', cls: 'intent-deployment' },
  CODE_GENERATION:  { label: 'Code Generation',   icon: '⚡', cls: 'intent-feature_request' },
  CODE_EXPLANATION: { label: 'Code Explanation',  icon: '💡', cls: 'intent-code_review' },
  OPTIMIZATION:     { label: 'Optimization',      icon: '⚙️', cls: 'intent-refactoring' },
};

const getIntentMeta = (intent) => {
  const key = (intent || '').toUpperCase().replace(/\s+/g, '_');
  return INTENT_META[key] || { label: intent || 'Unknown', icon: '🤖', cls: 'intent-default' };
};

const formatConfidence = (conf) => {
  if (conf == null) return '—';
  const pct = conf > 1 ? conf : conf * 100;
  return `${pct.toFixed(1)}%`;
};

const formatDate = (ts) => {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return ts;
  }
};

const IntentCard = ({ intent, confidence, input, timestamp, animate = true }) => {
  const meta = getIntentMeta(intent);
  const pct  = confidence > 1 ? confidence : (confidence ?? 0) * 100;

  const confidenceColor =
    pct >= 80 ? '#6ee7b7' :
    pct >= 50 ? '#fde047' :
                '#f87171';

  return (
    <div
      className={`glass-card rounded-2xl p-6 ${animate ? 'animate-fadeInUp' : ''}`}
      style={{ maxWidth: 640, width: '100%' }}
      role="region"
      aria-label="Intent Detection Result"
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <div
            style={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2))',
              borderRadius: '0.6rem',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.1rem',
              border: '1px solid rgba(99,102,241,0.2)',
            }}
          >
            {meta.icon}
          </div>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Detection Result
          </span>
        </div>
        {timestamp && (
          <span style={{ fontSize: '0.75rem', color: '#475569' }}>
            🕒 {formatDate(timestamp)}
          </span>
        )}
      </div>

      {/* Intent badge */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ fontSize: '0.72rem', color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
          Predicted Intent
        </div>
        <span className={`intent-badge ${meta.cls}`} style={{ fontSize: '0.95rem', padding: '0.45rem 1.1rem' }}>
          {meta.icon} {meta.label}
        </span>
      </div>

      {/* Confidence score */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.72rem', color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Confidence Score
          </span>
          <span style={{ fontSize: '1.15rem', fontWeight: 800, color: confidenceColor }}>
            {formatConfidence(confidence)}
          </span>
        </div>
        <div className="confidence-bar-bg">
          <div
            className="confidence-bar-fill"
            style={{
              width: `${Math.min(pct, 100)}%`,
              background: `linear-gradient(90deg, #6366f1, ${confidenceColor})`,
            }}
          />
        </div>
      </div>

      {/* Input preview */}
      {input && (
        <div>
          <div style={{ fontSize: '0.72rem', color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
            Input
          </div>
          <div
            className="glass-input code-textarea"
            style={{
              padding: '0.65rem 0.85rem',
              borderRadius: '0.65rem',
              fontSize: '0.83rem',
              color: '#94a3b8',
              lineHeight: 1.6,
              minHeight: 'unset',
              pointerEvents: 'none',
              background: 'rgba(9,9,11,0.4)',
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              textOverflow: 'ellipsis',
              whiteSpace: 'pre-wrap',
            }}
          >
            {input}
          </div>
        </div>
      )}
    </div>
  );
};

export { getIntentMeta, formatConfidence, formatDate };
export default IntentCard;

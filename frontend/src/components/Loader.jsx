import React from 'react';

/**
 * Loader — animated spinner with optional fullscreen overlay.
 * Props:
 *   fullScreen: boolean — centres loader in the entire viewport
 *   size: 'sm' | 'md' | 'lg'
 *   label: string — optional descriptive text
 */
const Loader = ({ fullScreen = false, size = 'md', label = '' }) => {
  const sizeMap = {
    sm: { outer: 28, inner: 20, border: 2.5 },
    md: { outer: 46, inner: 32, border: 3 },
    lg: { outer: 70, inner: 50, border: 4 },
  };
  const { outer, inner, border } = sizeMap[size] || sizeMap.md;

  const spinner = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
      {/* Dual-ring spinner */}
      <div style={{ position: 'relative', width: outer, height: outer }}>
        {/* outer ring */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: `${border}px solid rgba(99,102,241,0.15)`,
            borderTopColor: '#6366f1',
            animation: 'spin-slow 0.9s linear infinite',
          }}
        />
        {/* inner ring (reverse) */}
        <div
          style={{
            position: 'absolute',
            inset: (outer - inner) / 2,
            borderRadius: '50%',
            border: `${border - 0.5}px solid rgba(139,92,246,0.15)`,
            borderBottomColor: '#8b5cf6',
            animation: 'spin-slow 1.3s linear infinite reverse',
          }}
        />
        {/* centre dot */}
        <div
          style={{
            position: 'absolute',
            width: 6,
            height: 6,
            background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
            borderRadius: '50%',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />
      </div>
      {label && (
        <p style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>{label}</p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(8,11,20,0.92)',
          zIndex: 9999,
        }}
      >
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default Loader;

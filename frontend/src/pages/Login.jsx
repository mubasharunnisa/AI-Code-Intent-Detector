import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';

// ── Inline icons ─────────────────────────────────────────────────────────────
const EyeIcon = ({ show }) => (
  <svg width={16} height={16} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    {show
      ? <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
      : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
    }
  </svg>
);

const BrainIcon = () => (
  <svg width={24} height={24} viewBox="0 0 24 24" fill="none"
    stroke="white" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2z" />
    <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2z" />
  </svg>
);

const FEATURES = [
  { emoji: '🐛', label: 'Bug fix detection' },
  { emoji: '✨', label: 'Feature request analysis' },
  { emoji: '🔍', label: 'Code review insights' },
  { emoji: '🚀', label: 'Deployment intent recognition' },
];

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm]       = useState({ username: '', password: '' });
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleChange = (e) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username.trim() || !form.password) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const user = await login(form.username.trim(), form.password);
      toast.success(`Welcome back, ${user.username}!`, 'Signed in');
      navigate('/dashboard');
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Invalid credentials. Please try again.';
      setError(msg);
      toast.error(msg, 'Login Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', position: 'relative', overflow: 'hidden' }}>
      <div className="bg-mesh" />
      <div className="bg-orb-accent" />

      {/* ── Left panel (branding) ───────────────────────────────────────── */}
      <div
        className="animate-fadeIn"
        aria-hidden="true"
        style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', padding: '3rem',
          background: 'linear-gradient(160deg, rgba(99,102,241,0.08) 0%, rgba(139,92,246,0.05) 100%)',
          borderRight: '1px solid rgba(255,255,255,0.05)',
          position: 'relative', zIndex: 1,
        }}
      >
        {/* Decorative rings */}
        <div style={{
          position: 'absolute', width: 360, height: 360, borderRadius: '50%',
          top: '12%', left: '8%', border: '1px solid rgba(99,102,241,0.1)',
          animation: 'spin-slow 30s linear infinite',
        }} />
        <div style={{
          position: 'absolute', width: 220, height: 220, borderRadius: '50%',
          bottom: '18%', right: '12%', border: '1px solid rgba(139,92,246,0.08)',
          animation: 'spin-slow 20s linear infinite reverse',
        }} />

        <div style={{ position: 'relative', textAlign: 'center', maxWidth: 400 }}>
          {/* Logo */}
          <div style={{
            width: 80, height: 80, borderRadius: '1.75rem',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.5rem',
            boxShadow: '0 12px 40px rgba(99,102,241,0.5)',
          }}>
            <BrainIcon />
          </div>

          <h2 style={{ margin: '0 0 0.6rem', fontSize: '2.2rem', fontWeight: 800, color: '#f1f5f9', letterSpacing: '-0.03em' }}>
            IntentAI
          </h2>
          <p style={{ margin: '0 0 2.5rem', fontSize: '1rem', color: '#64748b', lineHeight: 1.7 }}>
            Understand the intent behind any code request using advanced AI — instantly.
          </p>

          {/* Feature chips */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.5rem' }}>
            {FEATURES.map(f => (
              <div key={f.label} style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                padding: '0.45rem 1rem',
                background: 'rgba(99,102,241,0.1)',
                border: '1px solid rgba(99,102,241,0.18)',
                borderRadius: '99px', fontSize: '0.8rem', color: '#a5b4fc', fontWeight: 500,
              }}>
                {f.emoji} {f.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right panel (form) ──────────────────────────────────────────── */}
      <div style={{
        width: 460, flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '2rem', position: 'relative', zIndex: 1,
      }}>
        <div className="glass-card rounded-2xl animate-fadeInUp" style={{ width: '100%', padding: '2.5rem 2rem' }}>

          <div style={{ marginBottom: '2rem' }}>
            <h1 style={{ margin: '0 0 0.35rem', fontSize: '1.6rem', fontWeight: 800, color: '#f1f5f9' }}>
              Welcome back
            </h1>
            <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748b' }}>
              Sign in to your IntentAI account
            </p>
          </div>

          {/* Error banner */}
          {error && (
            <div role="alert" className="animate-fadeInUp" style={{
              padding: '0.8rem 1rem', marginBottom: '1.25rem',
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: '0.75rem', color: '#fca5a5', fontSize: '0.85rem',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Username */}
            <div style={{ marginBottom: '1.1rem' }}>
              <label htmlFor="login-username" className="form-label">Username</label>
              <input
                id="login-username"
                name="username"
                type="text"
                autoComplete="username"
                className="glass-input"
                placeholder="e.g. mobina"
                value={form.username}
                onChange={handleChange}
                disabled={loading}
                required
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: '1.75rem' }}>
              <label htmlFor="login-password" className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password"
                  name="password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="glass-input"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  disabled={loading}
                  style={{ paddingRight: '2.75rem' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  style={{
                    position: 'absolute', right: '0.85rem', top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none', border: 'none', color: '#64748b',
                    cursor: 'pointer', display: 'flex', alignItems: 'center',
                    transition: 'color 0.2s',
                  }}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                  onMouseEnter={e => e.currentTarget.style.color = '#a5b4fc'}
                  onMouseLeave={e => e.currentTarget.style.color = '#64748b'}
                >
                  <EyeIcon show={showPw} />
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              id="login-submit-btn"
              type="submit"
              className="btn-primary"
              style={{ width: '100%', padding: '0.9rem' }}
              disabled={loading}
            >
              {loading ? <><Loader size="sm" /> Signing in…</> : '→ Sign In'}
            </button>
          </form>

          <div style={{
            display: 'flex', alignItems: 'center', gap: '0.75rem',
            margin: '1.5rem 0', color: '#334155',
          }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
            <span style={{ fontSize: '0.75rem', color: '#475569' }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
          </div>

          <p style={{ textAlign: 'center', margin: 0, fontSize: '0.875rem', color: '#475569' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#a5b4fc', fontWeight: 600 }}>Create one →</Link>
          </p>
        </div>
      </div>

      {/* Responsive */}
      <style>{`
        @media (max-width: 768px) {
          div[aria-hidden="true"] { display: none !important; }
          div[style*="width: 460"] { width: 100% !important; }
        }
      `}</style>
    </div>
  );
};

export default Login;

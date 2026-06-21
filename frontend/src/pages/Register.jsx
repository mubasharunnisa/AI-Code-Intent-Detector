import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Loader from '../components/Loader';

const EyeIcon = ({ show }) => (
  <svg width={16} height={16} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    {show
      ? <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
      : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
    }
  </svg>
);

const CheckIcon = () => (
  <svg width={13} height={13} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ROLES = ['USER', 'ADMIN'];

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm]       = useState({ username: '', password: '', confirmPassword: '', role: 'USER' });
  const [showPw, setShowPw]   = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleChange = (e) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  // Password strength
  const pwChecks = {
    length:  form.password.length >= 6,
    upper:   /[A-Z]/.test(form.password),
    number:  /[0-9]/.test(form.password),
  };
  const pwStrength  = Object.values(pwChecks).filter(Boolean).length;
  const strengthLabel = ['', 'Weak', 'Fair', 'Strong'][pwStrength] || '';
  const strengthColor = ['', '#f87171', '#fde047', '#6ee7b7'][pwStrength] || '#f87171';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.username.trim() || !form.password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (form.password.length < 5) {
      setError('Password must be at least 5 characters.');
      return;
    }

    setLoading(true);
    try {
      await register(form.username.trim(), form.password, form.role);
      toast.success('Account created! Redirecting to login…', 'Registration Successful');
      setTimeout(() => navigate('/login'), 1800);
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Registration failed. Username may already exist.';
      setError(msg);
      toast.error(msg, 'Registration Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', position: 'relative', overflow: 'hidden', padding: '2rem',
    }}>
      <div className="bg-mesh" />
      <div className="bg-orb-accent" />

      <div className="glass-card rounded-2xl animate-fadeInUp"
        style={{ width: '100%', maxWidth: 500, padding: '2.5rem 2rem', position: 'relative', zIndex: 1 }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: 60, height: 60, borderRadius: '1.1rem',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.1rem',
            boxShadow: '0 8px 28px rgba(99,102,241,0.45)',
            fontSize: '1.5rem',
          }}>
            🚀
          </div>
          <h1 style={{ margin: '0 0 0.3rem', fontSize: '1.6rem', fontWeight: 800, color: '#f1f5f9' }}>
            Create Account
          </h1>
          <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748b' }}>
            Join IntentAI — start detecting code intents
          </p>
        </div>

        {/* Error */}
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
          <div style={{ marginBottom: '1rem' }}>
            <label htmlFor="reg-username" className="form-label">Username</label>
            <input
              id="reg-username" name="username" type="text"
              autoComplete="username" className="glass-input"
              placeholder="Choose a username"
              value={form.username} onChange={handleChange}
              disabled={loading} required
            />
          </div>

          {/* Role picker */}
          <div style={{ marginBottom: '1rem' }}>
            <label className="form-label">Account Role</label>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              {ROLES.map(r => (
                <button
                  key={r} type="button"
                  onClick={() => setForm(f => ({ ...f, role: r }))}
                  style={{
                    flex: 1, padding: '0.65rem',
                    borderRadius: '0.75rem',
                    border: form.role === r
                      ? '1.5px solid rgba(99,102,241,0.6)'
                      : '1px solid rgba(255,255,255,0.07)',
                    background: form.role === r
                      ? 'rgba(99,102,241,0.15)'
                      : 'rgba(9,9,11,0.4)',
                    color: form.role === r ? '#a5b4fc' : '#64748b',
                    fontSize: '0.85rem', fontWeight: 600,
                    cursor: 'pointer', transition: 'all 0.2s',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                  }}
                  aria-pressed={form.role === r}
                  id={`role-${r.toLowerCase()}`}
                >
                  {form.role === r && <CheckIcon />}
                  {r === 'USER' ? '👤 User' : '🛡️ Admin'}
                </button>
              ))}
            </div>
          </div>

          {/* Password */}
          <div style={{ marginBottom: '0.85rem' }}>
            <label htmlFor="reg-password" className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="reg-password" name="password"
                type={showPw ? 'text' : 'password'}
                autoComplete="new-password" className="glass-input"
                placeholder="Min 5 characters"
                value={form.password} onChange={handleChange}
                disabled={loading} style={{ paddingRight: '2.75rem' }} required
              />
              <button
                type="button"
                onClick={() => setShowPw(v => !v)}
                style={{
                  position: 'absolute', right: '0.85rem', top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none', border: 'none', color: '#64748b',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'color 0.2s',
                }}
                tabIndex={-1}
                aria-label={showPw ? 'Hide password' : 'Show password'}
                onMouseEnter={e => e.currentTarget.style.color = '#a5b4fc'}
                onMouseLeave={e => e.currentTarget.style.color = '#64748b'}
              >
                <EyeIcon show={showPw} />
              </button>
            </div>
            {/* Strength meter */}
            {form.password && (
              <div style={{ marginTop: '0.5rem' }}>
                <div style={{ display: 'flex', gap: 4, marginBottom: '0.25rem' }}>
                  {[1,2,3].map(i => (
                    <div key={i} style={{
                      flex: 1, height: 3, borderRadius: 2,
                      background: pwStrength >= i ? strengthColor : 'rgba(255,255,255,0.07)',
                      transition: 'background 0.3s',
                    }} />
                  ))}
                </div>
                <span style={{ fontSize: '0.72rem', color: strengthColor, fontWeight: 600 }}>
                  {strengthLabel}
                </span>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div style={{ marginBottom: '1.75rem' }}>
            <label htmlFor="reg-confirm" className="form-label">Confirm Password</label>
            <input
              id="reg-confirm" name="confirmPassword"
              type={showPw ? 'text' : 'password'}
              autoComplete="new-password" className="glass-input"
              placeholder="Re-enter your password"
              value={form.confirmPassword} onChange={handleChange}
              disabled={loading}
              style={{
                borderColor: form.confirmPassword && form.password !== form.confirmPassword
                  ? 'rgba(239,68,68,0.5)' : undefined,
              }}
              required
            />
            {form.confirmPassword && form.password !== form.confirmPassword && (
              <p style={{ margin: '0.3rem 0 0', fontSize: '0.75rem', color: '#f87171' }}>
                Passwords don't match
              </p>
            )}
          </div>

          <button
            id="register-submit-btn"
            type="submit"
            className="btn-primary"
            style={{ width: '100%', padding: '0.9rem' }}
            disabled={loading}
          >
            {loading ? <><Loader size="sm" /> Creating account…</> : '🚀 Create Account'}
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
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#a5b4fc', fontWeight: 600 }}>Sign in →</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

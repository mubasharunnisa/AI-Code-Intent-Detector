import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';

// ── Section wrapper ───────────────────────────────────────────────────────────
const Section = ({ icon, title, sub, children }) => (
  <div className="glass-card rounded-2xl" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.1rem' }}>
      <span style={{ fontSize: '1.1rem' }}>{icon}</span>
      <div>
        <h3 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#f1f5f9' }}>{title}</h3>
        {sub && <p style={{ margin: 0, fontSize: '0.75rem', color: '#475569' }}>{sub}</p>}
      </div>
    </div>
    {children}
  </div>
);

// ── Toggle row ────────────────────────────────────────────────────────────────
const ToggleRow = ({ label, sub, checked, onChange, id }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
    <div>
      <div style={{ fontSize: '0.875rem', color: '#e2e8f0', fontWeight: 500 }}>{label}</div>
      {sub && <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '0.1rem' }}>{sub}</div>}
    </div>
    <button
      id={id}
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      style={{
        width: 44, height: 24, borderRadius: 12, border: 'none',
        background: checked ? 'linear-gradient(135deg,#6366f1,#8b5cf6)' : 'rgba(255,255,255,0.08)',
        cursor: 'pointer', position: 'relative', transition: 'background 0.25s',
        flexShrink: 0,
      }}
    >
      <div style={{
        position: 'absolute', top: 2,
        left: checked ? 22 : 2,
        width: 20, height: 20, borderRadius: '50%',
        background: '#fff',
        transition: 'left 0.25s cubic-bezier(0.4,0,0.2,1)',
        boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
      }} />
    </button>
  </div>
);

// ── Select field ──────────────────────────────────────────────────────────────
const SelectRow = ({ label, value, options, onChange, id }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
    <div style={{ fontSize: '0.875rem', color: '#e2e8f0', fontWeight: 500 }}>{label}</div>
    <select
      id={id}
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        background: 'rgba(9,9,11,0.6)', border: '1px solid rgba(255,255,255,0.1)',
        color: '#94a3b8', borderRadius: '0.5rem', padding: '0.35rem 0.65rem',
        fontSize: '0.82rem', cursor: 'pointer', outline: 'none', fontFamily: 'inherit',
      }}
    >
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

const Settings = () => {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  // ── Notification prefs ───────────────────────────────────────────────────
  const [notifs, setNotifs] = useState({
    successToast:  true,
    errorToast:    true,
    infoToast:     false,
    historyAlerts: false,
  });

  // ── Detection prefs ──────────────────────────────────────────────────────
  const [detection, setDetection] = useState({
    saveToHistory:   true,
    showConfidence:  true,
    autoDetect:      false,
    samplePrompts:   true,
  });

  // ── Display prefs ────────────────────────────────────────────────────────
  const [display, setDisplay] = useState({
    density:     'comfortable',  // compact | comfortable | spacious
    dateFormat:  'relative',     // relative | absolute
    pageSize:    '10',
  });

  // ── Data prefs ───────────────────────────────────────────────────────────
  const [clearing, setClearing] = useState(false);

  const handleClearHistory = () => {
    setClearing(true);
    setTimeout(() => {
      localStorage.removeItem('intent-history');
      toast.success('Detection history cleared successfully.', 'History Cleared');
      setClearing(false);
    }, 600);
  };

  const handleSave = () => {
    // In a real app, persist to backend
    toast.success('Settings saved successfully!', 'Settings Updated');
  };

  const handleSignOut = () => {
    logout();
    toast.info('You have been signed out.');
    navigate('/login');
  };

  const toggle = (group, setter) => (key) => (val) => setter(prev => ({ ...prev, [key]: val }));

  return (
    <div className="page-content animate-fadeIn">

      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.3rem' }}>
            <div style={{
              width: 42, height: 42, borderRadius: '0.85rem',
              background: 'linear-gradient(135deg,#6366f1,#06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem',
              boxShadow: '0 4px 16px rgba(99,102,241,0.4)',
            }}>⚙️</div>
            <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800, color: '#f1f5f9' }}>Settings</h2>
          </div>
          <p style={{ margin: 0, fontSize: '0.8rem', color: '#475569' }}>Customize your IntentAI experience</p>
        </div>
        <button
          id="settings-save-btn"
          className="btn-primary"
          onClick={handleSave}
          style={{ alignSelf: 'flex-end' }}
        >
          💾 Save Changes
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'start' }}>

        {/* ── Left column ─────────────────────────────────────────────── */}
        <div>
          <Section icon="🔔" title="Notifications" sub="Control what alerts you see">
            <ToggleRow id="setting-success-toast"  label="Success toasts"    sub="Show on successful detections"   checked={notifs.successToast}  onChange={toggle('notifs', setNotifs)('successToast')} />
            <ToggleRow id="setting-error-toast"    label="Error toasts"      sub="Show on API or network errors"   checked={notifs.errorToast}    onChange={toggle('notifs', setNotifs)('errorToast')} />
            <ToggleRow id="setting-info-toast"     label="Info toasts"       sub="Show informational messages"     checked={notifs.infoToast}     onChange={toggle('notifs', setNotifs)('infoToast')} />
            <ToggleRow id="setting-history-alerts" label="History alerts"    sub="Alert when history limit reached" checked={notifs.historyAlerts} onChange={toggle('notifs', setNotifs)('historyAlerts')} />
          </Section>

          <Section icon="🎨" title="Display" sub="Adjust the interface layout">
            <SelectRow
              id="setting-density" label="UI Density" value={display.density}
              options={[{ value: 'compact', label: 'Compact' }, { value: 'comfortable', label: 'Comfortable' }, { value: 'spacious', label: 'Spacious' }]}
              onChange={v => setDisplay(d => ({ ...d, density: v }))}
            />
            <SelectRow
              id="setting-date-format" label="Date Format" value={display.dateFormat}
              options={[{ value: 'relative', label: 'Relative (2h ago)' }, { value: 'absolute', label: 'Absolute (Jun 20, 2026)' }]}
              onChange={v => setDisplay(d => ({ ...d, dateFormat: v }))}
            />
            <SelectRow
              id="setting-page-size" label="History Page Size" value={display.pageSize}
              options={['5','10','20','50'].map(v => ({ value: v, label: `${v} rows` }))}
              onChange={v => setDisplay(d => ({ ...d, pageSize: v }))}
            />
          </Section>
        </div>

        {/* ── Right column ────────────────────────────────────────────── */}
        <div>
          <Section icon="🎯" title="Detection" sub="Configure intent detection behaviour">
            <ToggleRow id="setting-save-history"   label="Save to history"     sub="Persist detections in localStorage" checked={detection.saveToHistory}  onChange={toggle('detection', setDetection)('saveToHistory')} />
            <ToggleRow id="setting-show-confidence" label="Show confidence bar" sub="Display the animated bar on results" checked={detection.showConfidence} onChange={toggle('detection', setDetection)('showConfidence')} />
            <ToggleRow id="setting-auto-detect"    label="Auto-detect on type" sub="Detect after 1s pause (experimental)" checked={detection.autoDetect}   onChange={toggle('detection', setDetection)('autoDetect')} />
            <ToggleRow id="setting-sample-prompts" label="Show sample prompts"  sub="Display example prompts on detect page" checked={detection.samplePrompts} onChange={toggle('detection', setDetection)('samplePrompts')} />
          </Section>

          <Section icon="🗄️" title="Data & Privacy" sub="Manage your stored data">
            <div style={{ padding: '0.75rem 0' }}>
              <div style={{ fontSize: '0.875rem', color: '#e2e8f0', fontWeight: 500, marginBottom: '0.35rem' }}>
                Local Detection History
              </div>
              <div style={{ fontSize: '0.78rem', color: '#475569', marginBottom: '0.85rem' }}>
                {(() => {
                  try { return JSON.parse(localStorage.getItem('intent-history') || '[]').length; } catch { return 0; }
                })()} records stored locally in your browser
              </div>
              <button
                id="settings-clear-history-btn"
                className="btn-danger"
                onClick={handleClearHistory}
                disabled={clearing}
                style={{ fontSize: '0.82rem' }}
              >
                {clearing ? '⏳ Clearing…' : '🗑️ Clear History'}
              </button>
            </div>
          </Section>

          <Section icon="🔐" title="Account" sub="Account actions">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingTop: '0.5rem' }}>
              <div style={{
                padding: '0.85rem 1rem', borderRadius: '0.75rem',
                background: 'rgba(9,9,11,0.4)', border: '1px solid rgba(255,255,255,0.06)',
              }}>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '0.2rem' }}>Signed in as</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f1f5f9' }}>{user?.username}</div>
                <div style={{ fontSize: '0.75rem', color: user?.role === 'ADMIN' ? '#f87171' : '#a5b4fc', marginTop: '0.15rem' }}>
                  {user?.role}
                </div>
              </div>
              <button
                id="settings-signout-btn"
                className="btn-danger"
                onClick={handleSignOut}
                style={{ justifyContent: 'center', fontSize: '0.85rem' }}
              >
                🚪 Sign Out
              </button>
            </div>
          </Section>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          div[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default Settings;

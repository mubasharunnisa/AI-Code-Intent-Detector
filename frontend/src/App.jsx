import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import './App.css';

// ── Page imports (lazy-loadable in a larger app, eager here for simplicity) ──
import Login        from './pages/Login';
import Register     from './pages/Register';
import Dashboard    from './pages/Dashboard';
import DetectIntent from './pages/DetectIntent';
import History      from './pages/History';
import Admin        from './pages/Admin';
import Analytics    from './pages/Analytics';
import Profile      from './pages/Profile';
import Settings     from './pages/Settings';
import Footer       from './components/Footer';

/**
 * AppShell — the authenticated layout wrapper.
 * Renders Sidebar + Navbar + page content.
 */
const AppShell = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      {/* Fixed animated background */}
      <div className="bg-mesh" />
      <div className="bg-orb-accent" />

      {/* Sidebar */}
      <Sidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content area */}
      <div className="main-content">
        <Navbar onMenuToggle={() => setSidebarOpen(o => !o)} />
        <main style={{ flex: 1, position: 'relative', zIndex: 1 }}>
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
};

/**
 * App — root routing and authentication gating.
 */
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* ── Public routes ─────────────────────────────────── */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* ── Protected routes (authenticated users) ────────── */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <AppShell><Dashboard /></AppShell>
            </ProtectedRoute>
          } />

          <Route path="/detect" element={
            <ProtectedRoute>
              <AppShell><DetectIntent /></AppShell>
            </ProtectedRoute>
          } />

          <Route path="/history" element={
            <ProtectedRoute>
              <AppShell><History /></AppShell>
            </ProtectedRoute>
          } />

          <Route path="/analytics" element={
            <ProtectedRoute>
              <AppShell><Analytics /></AppShell>
            </ProtectedRoute>
          } />

          <Route path="/profile" element={
            <ProtectedRoute>
              <AppShell><Profile /></AppShell>
            </ProtectedRoute>
          } />

          <Route path="/settings" element={
            <ProtectedRoute>
              <AppShell><Settings /></AppShell>
            </ProtectedRoute>
          } />

          {/* ── Admin-only route ───────────────────────────────── */}
          <Route path="/admin" element={
            <ProtectedRoute requireAdmin>
              <AppShell><Admin /></AppShell>
            </ProtectedRoute>
          } />

          {/* ── Catch-all → redirect ───────────────────────────── */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

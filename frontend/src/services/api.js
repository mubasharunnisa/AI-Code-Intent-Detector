import axios from 'axios';

// ─── Base API instance ────────────────────────────────────────────────────────
// In development, Vite proxies /auth, /api, /admin → http://localhost:8083
// In production build, set VITE_API_BASE_URL to the backend origin.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request interceptor: attach JWT token automatically ──────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response interceptor: handle 401 Unauthorized ───────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Notify AuthContext via custom DOM event
      window.dispatchEvent(new Event('auth-unauthorized'));
    }
    return Promise.reject(error);
  }
);

// ─── Auth endpoints ───────────────────────────────────────────────────────────

/**
 * Register a new user.
 * POST /auth/register
 */
export const registerUser = async (username, password, role = 'USER') => {
  const response = await api.post('/auth/register', { username, password, role });
  return response.data;
};

/**
 * Login user and obtain JWT token.
 * POST /auth/login  →  { token, username, role }
 */
export const loginUser = async (username, password) => {
  const response = await api.post('/auth/login', { username, password });
  return response.data;
};

// ─── Intent detection endpoint ────────────────────────────────────────────────

/**
 * Detect the intent of a natural-language code request.
 * POST /api/intent/detect  →  { intent, confidence }
 */
export const detectIntent = async (inputText) => {
  const response = await api.post('/api/intent/detect', { inputText });
  // Backend returns: { predictedIntent, confidenceScore, inputText, createdAt }
  const d = response.data;
  return {
    intent:     d.predictedIntent ?? d.intent,
    confidence: d.confidenceScore ?? d.confidence,
    inputText:  d.inputText,
    createdAt:  d.createdAt,
  };
};

// ─── Admin endpoint ───────────────────────────────────────────────────────────

/**
 * Retrieve all prediction logs (Admin only).
 * GET /admin/logs  →  Array of log objects
 */
export const getAllLogs = async () => {
  const response = await api.get('/admin/logs');
  return response.data;
};

/**
 * Retrieve the current user's detection history from the server.
 * GET /api/history  →  Array of IntentLogSummary
 */
export const getUserHistory = async () => {
  const response = await api.get('/api/history');
  return response.data;
};

export default api;

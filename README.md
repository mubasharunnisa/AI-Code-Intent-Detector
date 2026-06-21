# 🧠 IntentAI — AI Code Intent Detector

<div align="center">

![IntentAI Banner](https://img.shields.io/badge/IntentAI-v1.0.0-6366f1?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyIj48cGF0aCBkPSJNMTIgMjJzOC00IDgtMTBWNWwtOC0zLTggM3Y3YzAgNiA4IDEwIDggMTB6Ii8+PC9zdmc+)
![React](https://img.shields.io/badge/React-18-61dafb?style=for-the-badge&logo=react)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.x-6db33f?style=for-the-badge&logo=springboot)
![Java](https://img.shields.io/badge/Java-17-orange?style=for-the-badge&logo=openjdk)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ed?style=for-the-badge&logo=docker)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**Understand the intent behind any code request — instantly, using AI.**

[Features](#-features) · [Architecture](#-architecture) · [Quick Start](#-quick-start) · [API Docs](#-api-endpoints) · [Docker](#-docker-deployment) · [Roadmap](#-future-enhancements)

</div>

---

## 📌 Overview

**IntentAI** is a full-stack web application that classifies natural-language code requests into structured developer intent categories using AI.

Given a prompt like *"Fix the null pointer exception in the login service"*, the system responds with `BUG_FIX` at `91.3%` confidence — instantly.

**Intent categories detected:**

| Category | Description |
|---|---|
| 🐛 `BUG_FIX` | Fixing errors, exceptions, crashes |
| ✨ `FEATURE_REQUEST` | Adding new functionality |
| 🔍 `CODE_REVIEW` | Reviewing or auditing code |
| 📝 `DOCUMENTATION` | Writing docs, comments, README |
| ✅ `TESTING` | Writing or improving tests |
| ♻️ `REFACTORING` | Optimizing or restructuring code |
| 🚀 `DEPLOYMENT` | CI/CD, Kubernetes, releases |
| 🤖 `CODE_GENERATION` | Building, scaffolding, creating |

---

## ✨ Features

- 🎯 **AI Intent Detection** — Hugging Face zero-shot classification (`facebook/bart-large-mnli`) with rule-based fallback
- 🔐 **JWT Authentication** — Secure login, registration, role-based access (`USER` / `ADMIN`)
- 📊 **Analytics Dashboard** — Recharts donut, area, and bar charts with real-time data
- 🕒 **Detection History** — Paginated, searchable, filterable local history
- 🛡️ **Admin Panel** — Full server-side logs accessible to ADMIN users
- 🌙 **Dark Mode UI** — Glassmorphism design with micro-animations
- 🔔 **Toast Notifications** — Animated success/error/info/warning toasts
- 📱 **Responsive Design** — Works on desktop, tablet, and mobile
- 🐳 **Docker Ready** — One-command deployment with `docker-compose up`

---

## 🏛️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND (React + Vite)             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐  │
│  │  Login   │  │  Detect  │  │Analytics │  │ Admin  │  │
│  │ Register │  │  Intent  │  │Dashboard │  │ Panel  │  │
│  └──────────┘  └──────────┘  └──────────┘  └────────┘  │
│                                                         │
│  AuthContext · ToastContext · Axios (JWT interceptors)  │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP (Vite proxy / Nginx proxy)
                       ▼
┌─────────────────────────────────────────────────────────┐
│              BACKEND (Spring Boot 3 · Java 17)          │
│                                                         │
│  ┌─────────────────┐   ┌────────────────────────────┐  │
│  │  AuthController │   │   IntentController          │  │
│  │  POST /register │   │   POST /api/intent/detect   │  │
│  │  POST /login    │   │   GET  /admin/logs          │  │
│  └────────┬────────┘   └────────────┬───────────────┘  │
│           │                         │                   │
│  ┌────────▼────────────────────────▼───────────────┐   │
│  │  Spring Security · JwtAuthenticationFilter       │   │
│  └────────────────────────────────────────────────-─┘   │
│                                                         │
│  ┌────────────────────────────────────────────────┐    │
│  │         IntentDetectionService                 │    │
│  │  ┌──────────────────┐  ┌─────────────────────┐ │    │
│  │  │  Hugging Face    │  │  Rule-based fallback │ │    │
│  │  │  Zero-Shot API   │→ │  Keyword classifier  │ │    │
│  │  └──────────────────┘  └─────────────────────┘ │    │
│  └────────────────────────────────────────────────┘    │
└──────────────────────┬──────────────────────────────────┘
                       │ JPA/Hibernate
                       ▼
┌─────────────────────────────────────────────────────────┐
│           DATABASE: H2 (dev) · MySQL 8 (prod)           │
│                                                         │
│   users table          intent_logs table                │
│  ┌──────────────┐     ┌──────────────────────────────┐  │
│  │ id, username │     │ id, user_id, input_text,     │  │
│  │ password,    │────▶│ predicted_intent,            │  │
│  │ role         │     │ confidence_score, created_at │  │
│  └──────────────┘     └──────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## 📁 Folder Structure

```
p1/
├── 📄 docker-compose.yml          # Orchestrates all 3 services
├── 📄 .env.example                # Environment variable template
│
├── frontend/                      # React + Vite + TailwindCSS v4
│   ├── 📄 Dockerfile              # Multi-stage: Node → Nginx
│   ├── 📄 nginx.conf              # SPA + reverse proxy config
│   ├── 📄 vite.config.js          # Vite + dev proxy to backend
│   ├── 📄 index.html              # Root HTML + Google Fonts
│   └── src/
│       ├── main.jsx               # App entry point
│       ├── App.jsx                # Router + protected routes
│       ├── index.css              # Global design system (tokens, utilities)
│       │
│       ├── context/
│       │   ├── AuthContext.jsx    # JWT state, login/logout/register
│       │   └── ToastContext.jsx   # Global toast notifications
│       │
│       ├── components/
│       │   ├── Navbar.jsx         # Top bar + Sign Out button
│       │   ├── Sidebar.jsx        # Navigation sidebar + Admin link
│       │   ├── Loader.jsx         # Dual-ring spinner component
│       │   └── IntentCard.jsx     # Result card with confidence bar
│       │
│       └── pages/
│           ├── Login.jsx          # Split-panel login page
│           ├── Register.jsx       # Register + password strength meter
│           ├── Dashboard.jsx      # Overview stats + quick actions
│           ├── DetectIntent.jsx   # Main detection form + sample prompts
│           ├── Analytics.jsx      # Recharts dashboard (donut, area, bar)
│           ├── History.jsx        # Paginated + filterable local history
│           └── Admin.jsx          # Server-side logs (ADMIN only)
│
└── backend/                       # Spring Boot 3 · Java 17 · Maven
    ├── 📄 Dockerfile              # Multi-stage: JDK → JRE Alpine
    └── src/main/
        ├── java/com/intentdetector/
        │   ├── controller/
        │   │   ├── AuthController.java         # /auth/register · /auth/login
        │   │   ├── IntentController.java       # /api/intent/detect
        │   │   └── AdminController.java        # /admin/logs
        │   │
        │   ├── service/
        │   │   ├── UserService.java            # Auth logic
        │   │   └── IntentDetectionService.java # HF API + rule-based fallback
        │   │
        │   ├── entity/
        │   │   ├── User.java                   # @Entity: users table
        │   │   └── IntentLog.java              # @Entity: intent_logs table
        │   │
        │   ├── dto/
        │   │   ├── LoginRequest.java           # record
        │   │   ├── RegisterRequest.java        # record
        │   │   ├── AuthResponse.java           # record
        │   │   ├── IntentRequest.java          # record { inputText }
        │   │   └── IntentResponse.java         # record
        │   │
        │   ├── repository/
        │   │   ├── UserRepository.java         # JPA
        │   │   └── IntentLogRepository.java    # JPA
        │   │
        │   └── security/
        │       ├── SecurityConfig.java         # CORS + filter chain
        │       ├── JwtUtils.java               # Generate + validate JWTs
        │       └── JwtAuthenticationFilter.java # Per-request JWT filter
        │
        └── resources/
            ├── application.properties          # Dev (H2)
            └── application-prod.properties     # Prod (MySQL, env vars)
```

---

## ⚡ Quick Start

### Prerequisites

| Tool | Version |
|---|---|
| Node.js | 18+ |
| Java JDK | 17+ |
| Maven | 3.8+ (or use `./mvnw`) |
| Git | any |

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/intentai.git
cd intentai
```

### 2. Start the Backend

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

✅ Starts on **http://localhost:8083**

> H2 console available at **http://localhost:8083/h2-console**
> JDBC URL: `jdbc:h2:mem:intent_db` | User: `sa` | Password: *(empty)*

### 3. Start the Frontend

```powershell
cd frontend
npm install
npm run dev
```

✅ Starts on **http://localhost:3000**

### 4. Create Your First User

1. Open **http://localhost:3000/register**
2. Register with role `ADMIN` to access all features
3. Sign in and start detecting intents

---

## 🔌 API Endpoints

### Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/register` | ❌ Public | Register a new user |
| `POST` | `/auth/login` | ❌ Public | Login, returns JWT |

**Register request:**
```json
{ "username": "alice", "password": "secret", "role": "USER" }
```
**Login response:**
```json
{ "token": "<jwt>", "username": "alice", "role": "USER" }
```

### Intent Detection

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/intent/detect` | ✅ Bearer | Detect intent of input text |

**Request:**
```json
{ "inputText": "Fix the null pointer exception in the login service" }
```
**Response:**
```json
{
  "predictedIntent": "BUG_FIX",
  "confidenceScore": 0.913,
  "inputText": "Fix the null pointer exception in the login service",
  "createdAt": "2026-06-20T10:30:00"
}
```

### Admin

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/admin/logs` | ✅ Bearer + ADMIN | Retrieve all detection logs |

**Response:** Array of log objects with `id`, `username`, `inputText`, `predictedIntent`, `confidenceScore`, `createdAt`.

### All requests requiring auth:
```
Authorization: Bearer <your-jwt-token>
```

---

## 🤖 AI Detection Engine

The backend uses a **two-tier classification strategy**:

### Tier 1 — Hugging Face Zero-Shot Classification
```
Model: facebook/bart-large-mnli
Endpoint: POST https://api-inference.huggingface.co/models/facebook/bart-large-mnli
```
- Sends the user's text + candidate labels to the HF Inference API
- Returns confidence scores for each label
- **Requires a free HuggingFace API token**

### Tier 2 — Rule-Based Fallback *(automatic)*
- Activates when the HF token is not set, or the API is unavailable
- Keyword matching with weighted scoring across 8 intent categories
- Confidence range: 50–93%
- Zero external dependencies

**To enable Hugging Face:**
1. Get a free token: https://huggingface.co/settings/tokens
2. Add to `application.properties`: `huggingface.api.token=hf_your_token_here`

---

## 🐳 Docker Deployment

### One-Command Start

```bash
# 1. Create .env from template
cp .env.example .env
# 2. Edit .env with real values (at minimum, change passwords)
# 3. Start all services
docker-compose up --build -d
```

| Service | URL |
|---|---|
| Frontend | http://localhost |
| Backend | http://localhost:8083 |
| MySQL | localhost:3306 |

### Useful Commands

```bash
# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Stop all services
docker-compose down

# Stop + remove volumes (⚠️ deletes database)
docker-compose down -v

# Rebuild a single service
docker-compose up --build -d backend
```

### Service Startup Order

```
MySQL (healthy) → Backend (healthy) → Frontend
```
Health checks ensure the backend never starts before MySQL is ready.

---

## 🚀 Production Deployment

### Option A — VPS / Cloud VM (Ubuntu)

```bash
# 1. Install Docker + Docker Compose
curl -fsSL https://get.docker.com | sh
sudo apt install docker-compose-plugin -y

# 2. Clone & configure
git clone https://github.com/your-username/intentai.git
cd intentai
cp .env.example .env
nano .env  # fill in real passwords + HF token

# 3. Start
docker-compose up --build -d

# 4. (Optional) Reverse proxy with Certbot SSL
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d yourdomain.com
```

### Option B — Frontend on Vercel / Netlify

```bash
# Frontend — build and deploy to Vercel
cd frontend
# Set env var in Vercel dashboard:
#   VITE_API_BASE_URL = https://api.yourdomain.com
npm run build
# Push to GitHub → connect to Vercel
```

**Backend on Railway / Render:**
1. Create a new Web Service
2. Set all environment variables from `.env.example`
3. Set `SPRING_PROFILES_ACTIVE=prod`
4. Attach a MySQL database service

### Option C — Manual Build (no Docker)

**Backend JAR:**
```powershell
cd backend
.\mvnw.cmd package -DskipTests
java -jar target/intent-detector-backend-*.jar --spring.profiles.active=prod
```

**Frontend static files:**
```powershell
cd frontend
npm run build
# Serve the dist/ folder with any static host (Nginx, Vercel, S3+CloudFront)
```

---

## 🔒 Security Checklist

Before deploying to production:

- [ ] Change `JWT_SECRET` to a new random 256-bit hex string: `openssl rand -hex 32`
- [ ] Change all database passwords in `.env`
- [ ] Set `SPRING_JPA_SHOW_SQL=false` (already done in prod profile)
- [ ] Disable H2 console (already done in prod profile)
- [ ] Enable HTTPS with a valid SSL certificate
- [ ] Restrict CORS to your actual domain in `SecurityConfig.java`
- [ ] Never commit `.env` to version control (it's in `.gitignore`)

---

## 📸 Screenshots

> Add screenshots of the running application here.

| Page | Preview |
|---|---|
| Login | *(screenshot)* |
| Dashboard | *(screenshot)* |
| Detect Intent | *(screenshot)* |
| Analytics | *(screenshot)* |
| Admin Panel | *(screenshot)* |

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 18 | UI framework |
| Vite 5 | Build tool + dev server |
| TailwindCSS v4 | Utility-first CSS |
| Recharts | Analytics charts |
| Axios | HTTP client with interceptors |
| React Router v6 | Client-side routing |
| React Context API | Auth + Toast state management |

### Backend
| Technology | Purpose |
|---|---|
| Spring Boot 3 | REST API framework |
| Spring Security | Auth + JWT filter chain |
| jjwt | JWT token generation + validation |
| Spring Data JPA | ORM layer |
| H2 | In-memory DB (development) |
| MySQL 8 | Relational DB (production) |
| RestTemplate | HTTP client for HF API calls |

### Infrastructure
| Technology | Purpose |
|---|---|
| Docker | Containerization |
| Docker Compose | Multi-service orchestration |
| Nginx | Static file serving + reverse proxy |
| Maven | Java build tool |

---

## 🔮 Future Enhancements

### Short-Term
- [ ] **Password Reset** — Email-based reset flow
- [ ] **OAuth2 Login** — GitHub / Google sign-in via Spring Security OAuth2
- [ ] **Multi-language support** — Detect intents in Spanish, French, German
- [ ] **Batch Detection** — Upload a CSV of requests and download results

### Medium-Term
- [ ] **Custom Model Training** — Fine-tune a BERT model on user-labelled data
- [ ] **Confidence Threshold** — User-configurable minimum confidence alerts
- [ ] **Team Workspaces** — Share detection history across a team
- [ ] **Webhook Support** — Send results to Slack, Teams, or custom URLs
- [ ] **Export** — Download history as CSV/JSON

### Long-Term
- [ ] **VS Code Extension** — Detect intent directly from the editor
- [ ] **GitHub Action** — Classify PR descriptions automatically
- [ ] **On-Premise ML Model** — Run the model locally (no API key needed)
- [ ] **Intent Analytics API** — Expose analytics as a REST API for third parties

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'feat: add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

Please follow [Conventional Commits](https://www.conventionalcommits.org/).

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Built with ❤️ using React, Spring Boot, and AI

⭐ **Star this repo if you find it useful!** ⭐

</div>

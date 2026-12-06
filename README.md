# Askello

> **Live & Asynchronous Polling Platform** — Gather opinions, capture feedback, and make decisions in real time with zero friction.

[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)
[![Node Version](https://img.shields.io/badge/Node.js-v18%2B%20%2F%20v20%2B-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748.svg)](https://www.prisma.io/)
[![Socket.io](https://img.shields.io/badge/Socket.io-Real--time-010101.svg)](https://socket.io/)

---

## About Askello

**Askello** is a fast, distraction-free polling platform built for teams, classrooms, and communities. Instead of bloated survey tools or result pages you have to keep refreshing, Askello lets you launch a poll in seconds, share a clean link, and watch verified votes update live on your analytics dashboard.

- **Create in seconds:** Build structured multi-question polls with clear deadlines.
- **Vote effortlessly:** Support open anonymous voting or authenticated one-vote-per-account polls.
- **See answers live:** Track response counts, option breakdowns, and leading choices in real time over WebSockets.

---

## Key Features

- **Real-Time Analytics:** Powered by room-scoped Socket.io channels. Votes stream directly to the poll creator's analytics view with live counts, percentages, and leading-choice highlights.
- **Two Voting Modes:**
  - `AUTHENTICATED`: Requires sign-in and enforces one vote per user account and browser.
  - `ANONYMOUS`: Lets anyone with the link vote without registering, while guarding against duplicate browser submissions.
- **Guided Poll Builder:** Create multi-question polls with single-select multiple-choice options, required/optional flags, and an easy Date & Time picker with quick presets (`+1h`, `+24h`, `+3d`, `+7d`).
- **Draft, Publish & Expiry Lifecycle:** Keep polls as drafts until ready, publish with one click, and automatically close polls (and reveal results) once their expiration time is reached.
- **Creator Dashboard & Explore Feed:** Manage drafts, published polls, and analytics from **Dashboard**, and browse public active/closed polls in **Explore**.
- **Production Security & Performance:**
  - `bcrypt` password hashing + JWT access & rotating refresh tokens in HttpOnly cookies.
  - Request validation with `Joi`, `helmet` security headers, `compression`, and vote rate limiting.
  - TanStack Query caching with hover prefetching and non-blocking public page loading.
- **Clean, Responsive UI:** Built with a cohesive light teal design system across desktop, tablet, and mobile screens.

---

## How to Use Askello

1. **Create an Account & Sign In**
   - Register at `/register` or sign in at `/login` to create and manage polls.
2. **Create a Poll (`Create`)**
   - **Step 1 (Details):** Enter a poll title, choose `Authenticated` or `Anonymous` response mode, and pick an expiration time (defaults to 24 hours if left blank).
   - **Step 2 (Questions):** Add one or more questions with 4 options each and submit to save as a draft.
3. **Publish & Share (`Dashboard`)**
   - Open **Dashboard** (`/dashboard`), click **Publish** on a draft poll, and copy the share link (`/polls/:pollId`).
4. **Vote & Browse (`Explore`)**
   - Participants can vote via the shared link or discover public polls under **Explore** (`/polls`). Once a poll expires, anyone opening its link sees the final results.
5. **Track Live Results (`Analytics`)**
   - Click **Analytics** on any of your polls in **Dashboard** to watch responses, percentages, and totals update live.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, TanStack Router, TanStack Query v5, TanStack Form, Zod, Zustand, Axios, Socket.io Client, Lucide React, Sonner |
| **Backend** | Node.js, Express 5, TypeScript, Socket.io, PostgreSQL, Prisma ORM 7 (`@prisma/adapter-pg`), Joi, JWT, bcrypt |
| **Security & Infra** | `helmet`, `compression`, `express-rate-limit`, `cookie-parser`, `cors`, Docker Compose |

---

## Repository Structure

```text
pollflow/
├── backend/
│   ├── docker-compose.yml       # Local PostgreSQL container
│   ├── prisma/
│   │   ├── schema.prisma        # PostgreSQL models, indexes & relations
│   │   └── migrations/          # Prisma migrations
│   └── src/
│       ├── app.ts               # Express app, helmet, compression, CORS & routes
│       ├── server.ts            # HTTP + Socket.io server entry point
│       ├── common/              # DB pool, constants, middlewares & helpers
│       ├── modules/             # auth, poll, and response modules
│       └── realtime/            # Socket.io auth & analytics rooms
├── frontend/
│   ├── public/                  # Static favicon & public assets
│   └── src/
│       ├── components/          # Navbar, Hero, Features, Footer, Poll cards & builders
│       ├── pages/               # Home, Explore, CreatePoll, Dashboard, Analytics, Poll, Auth
│       ├── routes/              # TanStack file-based routes
│       ├── services/            # Axios client (auto-refresh) & API services
│       ├── socket/              # Socket.io singleton
│       ├── store/               # Zustand auth store
│       └── styles/              # Token-driven responsive stylesheets
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js** v18+ (recommended v20+)
- **npm** v9+
- **PostgreSQL** (local via Docker Compose or hosted such as Neon / Supabase)

### 1. Clone the Repository
```bash
git clone https://github.com/Mehtab-786/pollflow.git
cd pollflow
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env` with your database URL and secrets:
```env
PORT=5000
NODE_ENV="development"
CORS_ORIGIN="http://localhost:5173"
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/polling_db?schema=public"

JWT_ACCESS_TOKEN="your_access_token_secret"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_TOKEN="your_refresh_token_secret"
JWT_REFRESH_EXPIRES_IN="7d"
COOKIE_SECRET="your_cookie_secret"
SALTROUNDS=10
```

Start PostgreSQL (if using Docker), apply migrations, and start the API server:
```bash
docker compose up -d
npx prisma migrate dev
npm run dev
```
Backend runs at `http://localhost:5000` (health check: `GET /health`).

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

Create `frontend/.env`:
```env
VITE_BASE_URL="http://localhost:5000/api/v1"
VITE_SOCKET_URL="http://localhost:5000"
```

Start the frontend app:
```bash
npm run dev
```
Frontend runs at `http://localhost:5173`.

### Production Build
```bash
# Backend
cd backend && npm run build && npm start

# Frontend
cd frontend && npm run build
```

---

## API Overview

| Method | Endpoint | Purpose | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Create user account & set cookies | Public |
| `POST` | `/api/v1/auth/login` | Sign in & set auth cookies | Public |
| `POST` | `/api/v1/auth/refresh` | Rotate tokens & return user | Refresh cookie |
| `POST` | `/api/v1/auth/logout` | Clear auth cookies | Public |
| `GET` | `/api/v1/auth/me` | Get authenticated user profile | Protected |
| `POST` | `/api/v1/polls` | Create a poll (draft) | Protected |
| `GET` | `/api/v1/polls` | List all published polls | Public |
| `GET` | `/api/v1/polls/me` | List polls created by current user | Protected |
| `GET` | `/api/v1/polls/:id` | Get active poll or expired results | Public |
| `POST` | `/api/v1/polls/:id/publish` | Publish a draft poll | Creator |
| `GET` | `/api/v1/polls/:id/analytics` | Get full poll analytics breakdown | Creator |
| `POST` | `/api/v1/polls/:pollId/response` | Submit anonymous poll response | Public |
| `POST` | `/api/v1/polls/:pollId/response/auth` | Submit authenticated poll response | Protected |
| `GET` | `/health` | Server health & uptime | Public |

---

## 🔮 Version 2 Soon

We are actively designing the next phase of Askello! Here is a sneak peek at what's planned for **Version 2**:

- 🏆 **Interactive Quiz Mode & Instant Scoring**: Turn polls into knowledge assessments with correct answers and automated score cards.
- 📥 **Export to CSV / PDF**: Download full voter turnout breakdowns and high-resolution chart reports.
- 📱 **QR Code Sharing**: Instantly generate and project QR codes for seamless in-person and classroom voting.
- 🎨 **Custom Themes & Branding**: Allow creators to customize poll themes, logos, and accent colors.
- 🧩 **Embeddable Widgets**: Embed interactive Askello polls directly into external websites, blogs, or documentation.

> 🚀 **Stay tuned — Version 2 Soon!**

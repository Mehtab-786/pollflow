# PollFlow ⚡

> **Live & Asynchronous Polling Platform** — Gather opinions, capture feedback, and make decisions in real time with zero friction.

[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)
[![Node Version](https://img.shields.io/badge/Node.js-v18%2B%20%2F%20v20%2B-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748.svg)](https://www.prisma.io/)
[![Socket.io](https://img.shields.io/badge/Socket.io-Real--time-010101.svg)](https://socket.io/)

---

## 📌 About the Project

**PollFlow** is a modern, end-to-end polling application designed for speed, clarity, and instant feedback. Traditional polling solutions are often cluttered with paywalls, complex survey builders, or static result pages that require constant manual refreshing. 

PollFlow strips away the noise:
- Authors can craft flexible single or multi-question polls in seconds.
- Respondents can cast their votes seamlessly either anonymously or authenticated.
- Poll creators can view **live-streaming analytics** updated instantly over WebSockets the very second a ballot is cast.

Whether you are polling a team during a standup, running a classroom check-in, or collecting community feedback, PollFlow delivers answers with clarity and speed.

---

## 🚀 Key Features

- **⚡ Real-Time Live Analytics**: Powered by Socket.io channels. Whenever a participant votes, live vote counts, percentages, and response totals animate on the creator's analytics screen with zero page reloads.
- **🔒 Dual Response Modes**:
  - `AUTHENTICATED`: Restricts voting to registered users with a strict one-vote-per-user constraint enforced at the database layer.
  - `ANONYMOUS`: Public mode where anyone with the poll link can cast their answer quickly without registering.
- **📝 Flexible Question Builder**:
  - Multiple choice questions with single-select or multi-select modes.
  - Mark questions as optional or strictly required.
  - Dynamic addition and removal of choices.
- **⏳ Lifecycle Management & Expiry Dates**: Set an optional expiration timestamp or leave polls open. Authors can draft and edit polls before publishing them to the public.
- **📊 Creator Dashboard**: Complete overview of all created polls, draft/published status tags, total responses collected, and instant access to analytics or share links.
- **🔐 Robust Authentication & Token Rotation**:
  - Secure password hashing with `bcrypt`.
  - Short-lived Access Tokens (JWT) + silent Refresh Token rotation via HTTP-only, secure cookies.
  - Automatic token renegotiation and re-authentication for WebSocket connections.
- **🎨 Sleek Dark-Mode UI**: Built with a custom, tailored dark theme, accessible contrast, smooth transitions, toast feedback via `sonner`, and responsive layouts.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: [React 19](https://react.dev/) with [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Routing**: [TanStack Router](https://tanstack.com/router) (file-based, type-safe navigation)
- **Data Fetching & Cache**: [TanStack Query v5](https://tanstack.com/query)
- **Forms & Validation**: [TanStack Form](https://tanstack.com/form) + [Zod](https://zod.dev/)
- **Real-Time Client**: [Socket.io Client](https://socket.io/docs/v4/client-api/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/) (client auth & session)
- **Notifications**: [Sonner](https://sonner.emilkowal.ski/)
- **Styling**: Vanilla CSS (modular design system with variables, glassmorphism & micro-animations)

### Backend
- **Runtime & Server**: [Node.js](https://nodejs.org/) & [Express 5](https://expressjs.com/) (ES Modules)
- **Real-Time Engine**: [Socket.io](https://socket.io/) (room-based broadcast pipelines)
- **Database & ORM**: [PostgreSQL 17](https://www.postgresql.org/) & [Prisma ORM 7](https://www.prisma.io/)
- **Validation**: [Joi](https://joi.dev/)
- **Authentication**: [JSON Web Tokens (jsonwebtoken)](https://github.com/auth0/node-jsonwebtoken) & [bcrypt](https://github.com/kelektiv/node.bcrypt.js)
- **HTTP Utilities**: `cors`, `cookie-parser`, `dotenv`
- **Development Tooling**: `tsx` (TypeScript execution and hot-watch)

---

## 📁 Repository Structure

```text
pollflow/
├── backend/
│   ├── docker-compose.yml       # Local PostgreSQL 17 container
│   ├── prisma/
│   │   ├── schema.prisma        # Database models & relationships
│   │   └── migrations/          # Version-controlled SQL migrations
│   ├── src/
│   │   ├── app.ts               # Express application middleware & routes
│   │   ├── server.ts            # HTTP & Socket.io server entry point
│   │   ├── common/              # Config, DB, utils & global middlewares
│   │   ├── modules/
│   │   │   ├── auth/            # Register, login, refresh, me
│   │   │   ├── poll/            # Poll CRUD, publishing, analytics & socket handlers
│   │   │   └── response/        # Ballot submission & broadcast logic
│   │   └── realtime/            # Socket.io authentication & room gateway
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable UI cards, forms, headers
│   │   ├── pages/               # Home, Dashboard, Poll, Analytics, Auth
│   │   ├── routes/              # TanStack Router route definitions
│   │   ├── services/            # Axios API client & endpoints
│   │   ├── socket/              # Client-side Socket.io singleton
│   │   ├── store/               # Zustand auth stores
│   │   └── styles/              # Component & layout CSS stylesheets
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

---

## ⚙️ How to Run Locally

### 1. Prerequisites
Ensure you have the following installed on your machine:
- [Node.js](https://nodejs.org/) (v18.0.0 or higher, recommended v20+)
- [npm](https://www.npmjs.com/) (v9+)
- [Docker & Docker Compose](https://www.docker.com/) (optional, if running PostgreSQL locally in a container)

---

### 2. Clone the Repository

```bash
git clone https://github.com/Mehtab-786/pollflow.git
cd pollflow
```

---

### 3. Backend Setup

1. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the Database (Docker)**:
   You can launch a local PostgreSQL 17 database instance using the provided `docker-compose.yml`:
   ```bash
   docker compose up -d
   ```
   *(Alternatively, you can provide an external PostgreSQL database string such as Supabase or Neon).*

4. **Configure Environment Variables**:
   Create a `.env` file inside the `backend/` folder based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

   Fill in your configuration:
   ```env
   PORT=5000
   NODE_ENV="development"
   CORS_ORIGIN="http://localhost:5173"

   # PostgreSQL Connection string
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/polling_db?schema=public"

   # JWT & Security Secrets
   JWT_SECRET="your_jwt_super_secret_key"
   JWT_ACCESS_TOKEN="your_access_token_secret"
   JWT_ACCESS_EXPIRES_IN="15m"
   JWT_REFRESH_TOKEN="your_refresh_token_secret"
   JWT_REFRESH_EXPIRES_IN="7d"
   SALTROUNDS=10
   ```

5. **Run Prisma Migrations & Generate Client**:
   Apply existing schema migrations to your database and generate the Prisma client:
   ```bash
   npx prisma migrate dev
   ```

6. **Start the Backend Server**:
   ```bash
   npm run dev
   ```
   The backend API and Socket.io server will be running at **`http://localhost:5000`**. You can verify health status at `http://localhost:5000/health`.

---

### 4. Frontend Setup

1. **Open a new terminal and navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file inside `frontend/`:
   ```env
   VITE_BASE_URL="http://localhost:5000/api/v1"
   VITE_SOCKET_URL="http://localhost:5000"
   ```

4. **Start the Frontend Development Server**:
   ```bash
   npm run dev
   ```
   The application will be live at **`http://localhost:5173`**.

---

## 🎯 How to Use It

Follow this quick walk-through to see PollFlow in action:

1. **Sign Up & Log In**:
   - Go to `http://localhost:5173/register` and create an account.
   - Log in at `http://localhost:5173/login`. Your session will be safely preserved via secure tokens.

2. **Create a New Poll**:
   - Click on **"Create a Poll"** in the navigation bar or home page.
   - Step 1: Set the poll title, response mode (`AUTHENTICATED` or `ANONYMOUS`), and an optional expiry date.
   - Step 2: Add your questions, configure choice types (single choice or multi-select), and add options.
   - Hit **Submit** to save your poll.

3. **Manage & Publish**:
   - Go to your **Dashboard** (`/dashboard`).
   - Find your draft poll and click **Publish**. Once published, the poll becomes accessible to participants.

4. **Share & Vote**:
   - Click **"View Poll"** or copy the shareable poll link (format: `/polls/:pollId`).
   - Open the link in a separate browser tab or an incognito window.
   - If the poll is marked `ANONYMOUS`, anyone can vote immediately. If `AUTHENTICATED`, the user is prompted to sign in first.
   - Pick the choices and click **Submit Response**.

5. **Watch Real-Time Analytics**:
   - Return to your creator dashboard and click **"Analytics"** on the poll card (`/analytics/:pollId`).
   - The green **"Live Connected"** indicator confirms the active WebSocket channel.
   - As new responses are submitted by users anywhere, the charts, option counters, and vote percentages will dynamically update on your screen in real time!

---

## 📡 API Endpoints Overview

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Register new user account | Public |
| `POST` | `/api/v1/auth/login` | Login and receive auth cookies & token | Public |
| `POST` | `/api/v1/auth/refresh` | Refresh access token using refresh cookie | Public |
| `POST` | `/api/v1/auth/logout` | Clear auth cookies and end session | Protected |
| `GET` | `/api/v1/auth/me` | Fetch currently logged-in user profile | Protected |
| `POST` | `/api/v1/polls` | Create a new poll with questions & options | Protected |
| `GET` | `/api/v1/polls` | List all publicly published polls | Public |
| `GET` | `/api/v1/polls/me` | List polls created by the authenticated user | Protected |
| `GET` | `/api/v1/polls/:id` | Get poll details and questions for voting | Public / Auth |
| `POST` | `/api/v1/polls/:id/publish` | Publish a drafted poll | Protected (Creator) |
| `GET` | `/api/v1/polls/:id/analytics` | Fetch initial aggregated analytics data | Protected (Creator) |
| `POST` | `/api/v1/polls/:pollId/response`| Submit responses / cast votes | Public / Auth |
| `GET` | `/health` | Server health check and uptime | Public |

---

## 🔮 Version 2 Soon

We are actively designing the next phase of PollFlow! Here is a sneak peek at what's planned for **Version 2**:

- 🏆 **Interactive Quiz Mode & Instant Scoring**: Turn polls into knowledge assessments with correct answers and automated score cards.
- 📥 **Export to CSV / PDF**: Download full voter turnout breakdowns and high-resolution chart reports.
- 📱 **QR Code Sharing**: Instantly generate and project QR codes for seamless in-person and classroom voting.
- 🎨 **Custom Themes & Branding**: Allow creators to customize poll themes, logos, and accent colors.
- 🧩 **Embeddable Widgets**: Embed interactive PollFlow polls directly into external websites, blogs, or documentation.

> 🚀 **Stay tuned — Version 2 Soon!**

# 📚 Study App

A full-stack productivity application for tracking study sessions, managing goals, and visualising learning progress over time.

---

## 🗂️ Project Structure

```
Study-App/
├── frontend/   # Next.js 16 — UI & client
└── Backend/    # NestJS 11 — REST API & database
```

---

## ✨ Features

- 🔐 **Authentication** — Register, login, JWT-based session management
- ⏱️ **Study Sessions** — Start, pause, and complete timed study sessions
- 📚 **Subjects** — Organise sessions by custom subjects with colour & icon
- 🎯 **Goals** — Set daily & weekly study targets and track achievement
- 📊 **Analytics** — Charts and heatmaps powered by Recharts
- 🔥 **Streaks** — Motivation engine tracking consecutive study days
- ⚙️ **Settings** — Profile, preferences, password, and account management
- 🌙 **Dark Mode** — Theme support via `next-themes`

---

## 🛠️ Tech Stack

### Frontend
| Tech | Version | Purpose |
|---|---|---|
| Next.js | 16.2 | App framework (App Router) |
| React | 19 | UI library |
| TypeScript | 5 | Type safety |
| Tailwind CSS | 4 | Styling |
| Framer Motion | 12 | Animations |
| Recharts | 3 | Charts & analytics |
| Lucide React | latest | Icons |

### Backend
| Tech | Version | Purpose |
|---|---|---|
| NestJS | 11 | REST API framework |
| Prisma | 5 | ORM & migrations |
| PostgreSQL | — | Database |
| JWT + Passport | — | Authentication |
| bcrypt | 6 | Password hashing |
| TypeScript | 5 | Type safety |

---

## ⚙️ Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [PostgreSQL](https://www.postgresql.org/) running locally
- npm

---

## 🚀 Getting Started

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd Study-App
```

### 2. Set up the Backend

```bash
cd Backend
npm install
```

Create a `.env` file in `Backend/`:

```env
DATABASE_URL="postgresql://<user>:<password>@localhost:5432/study-app"
JWT_SECRET=your_jwt_secret_here
PORT=3001
```

Run database migrations and generate the Prisma client:

```bash
npx prisma migrate dev
npx prisma generate
```

Start the backend:

```bash
# Development (watch mode — auto-restarts on changes)
npm run start:dev

# Production
npm start
```

> Backend runs on **http://localhost:3001**

---

### 3. Set up the Frontend

```bash
cd frontend
npm install
```

Create a `.env.local` file in `frontend/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Start the frontend:

```bash
npm run dev
```

> Frontend runs on **http://localhost:3000** (or the next available port)

---

## 🔌 Port Layout

| Service | Port | URL |
|---|---|---|
| NestJS Backend | **3001** | http://localhost:3001 |
| Next.js Frontend | **3000** | http://localhost:3000 |

> If port 3000 is occupied, Next.js will automatically use the next available port (e.g. 3002).

---

## 📡 API Overview

All routes are prefixed with the controller path. The base URL is `http://localhost:3001`.

### Auth — `/auth`
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | ❌ | Create a new account |
| POST | `/auth/login` | ❌ | Login, returns JWT |
| GET | `/auth/me` | ✅ | Get current user (basic) |
| GET | `/auth/profile` | ✅ | Get full profile |
| PUT | `/auth/profile` | ✅ | Update name/email |
| PUT | `/auth/password` | ✅ | Change password |
| PUT | `/auth/preferences` | ✅ | Update study goals & timezone |
| DELETE | `/auth/account` | ✅ | Delete account |

### Study Sessions — `/study-session`
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/study-session` | ✅ | Start a session |
| GET | `/study-session` | ✅ | List all sessions |
| PUT | `/study-session/:id` | ✅ | Update a session |
| DELETE | `/study-session/:id` | ✅ | Delete a session |

### Subjects — `/subjects`
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/subjects` | ✅ | Create a subject |
| GET | `/subjects` | ✅ | List subjects |
| PUT | `/subjects/:id` | ✅ | Update a subject |
| DELETE | `/subjects/:id` | ✅ | Delete a subject |

### Goals — `/goals`
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/goals` | ✅ | Create a goal |
| GET | `/goals` | ✅ | List goals |
| PUT | `/goals/:id` | ✅ | Update a goal |
| DELETE | `/goals/:id` | ✅ | Delete a goal |

> ✅ = Requires `Authorization: Bearer <token>` header

---

## 🗃️ Database Schema

The Prisma schema defines the following models:

- **User** — Core identity (name, email, hashed password)
- **Profile** — Daily/weekly goal preferences & timezone
- **StudySession** — Individual timed sessions (active / paused / completed)
- **Subject** — User-defined categories (Math, Coding, etc.)
- **Goal** — Daily or weekly targets with achievement tracking
- **Streak** — Current and longest consecutive study day streaks
- **DailyLog** — Pre-aggregated daily stats for dashboard & heatmaps
- **Reminder** — Scheduled study nudges

---

## 🗄️ Useful Prisma Commands

```bash
# Run migrations after schema changes
npx prisma migrate dev --name <migration-name>

# Open Prisma Studio (visual DB browser)
npx prisma studio

# Regenerate Prisma client after schema changes
npx prisma generate
```

---

## 📁 Frontend Pages

| Route | Description |
|---|---|
| `/` | Landing / home |
| `/login` | Login page |
| `/register` | Registration page |
| `/dashboard` | Main dashboard with session overview |
| `/goals` | Goal management |
| `/history` | Session history |
| `/analytics` | Charts & statistics |
| `/settings` | Profile, preferences & account |

---

## 📜 License

This project is private and unlicensed.

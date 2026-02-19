# VANTAGE / Access — MVP

A verified experience marketplace. Students earn experience by completing real work. Companies receive deliverables and evaluate talent. The platform verifies, structures, and standardizes trust.

## Core Flow (MVP)

**Student** → claims project → submits work (deliverables + process log) → **Company** approves → **Verified badge** appears on student profile.

## Tech Stack

- **Frontend:** Next.js 16, React, Tailwind CSS, App Router
- **Backend:** Next.js API routes
- **Database:** PostgreSQL, Prisma ORM
- **Auth:** NextAuth.js v5 (Credentials provider)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and fill in:

```bash
cp .env.example .env
```

- `DATABASE_URL` — PostgreSQL connection string (e.g. `postgresql://user:pass@localhost:5432/vantage_dev`)
- `AUTH_SECRET` — Generate with `openssl rand -base64 32`
- `NEXTAUTH_URL` — `http://localhost:3000` for local dev

### 3. Database

Ensure PostgreSQL is running, then:

```bash
npx prisma migrate dev
```

### 4. Run dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## MVP Features

| Feature | Status |
|---------|--------|
| Student sign up + profile | ✅ |
| Company sign up + profile | ✅ |
| Company posts project | ✅ |
| Project board (view + claim) | ✅ |
| Project workspace + submission | ✅ |
| Company review (approve/reject) | ✅ |
| Verified badge on profile | ✅ |

## Routes

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/login` | Log in |
| `/register` | Sign up (student or company) |
| `/dashboard` | Role-based dashboard |
| `/projects` | Browse and claim projects |
| `/projects/new` | Post a project (company) |
| `/projects/[id]/workspace` | Project workspace + submit |
| `/claims/[id]/review` | Review submission (company) |

## API

- `POST /api/auth/register` — Register student or company
- `GET /api/projects` — List open projects
- `POST /api/projects` — Create project (company)
- `POST /api/projects/[id]/claim` — Claim project (student)
- `POST /api/claims/[id]/submit` — Submit work (student)
- `POST /api/claims/[id]/review` — Approve/reject (company)
- `GET /api/me` — Current user + profile + badges/claims

## Out of scope (MVP)

- Payments automation
- Reputation/XP algorithms
- AI detection
- Crash course / qualification gate
- Message threads

See `MVP_SPEC.md` for the full spec and GitHub Issues checklist.

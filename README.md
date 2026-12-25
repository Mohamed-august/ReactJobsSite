# React Jobs (Next.js + SQLite)

A full-stack job listing web application built with **Next.js (App Router)**, **React**, **Tailwind CSS**, and **SQLite** (`node:sqlite`).

## Features

- **Frontend (Next.js App Router):**
  - Home page displaying recent job listings
  - Full jobs directory (`/jobs`)
  - Individual job detail view (`/jobs/[id]`)
  - Add (`/add-job`) and edit (`/edit-job/[id]`) job forms with validation and toast notifications
- **Backend (Next.js Route Handlers):**
  - `GET /api/jobs` — List all jobs (supports `?limit=N`)
  - `POST /api/jobs` — Create a new job
  - `GET /api/jobs/[id]` — Fetch a single job
  - `PUT /api/jobs/[id]` — Update an existing job
  - `DELETE /api/jobs/[id]` — Delete a job
- **Database (SQLite):**
  - Persists jobs in `data/jobs.db` using Node's built-in `node:sqlite` (`DatabaseSync`)
  - Automatically creates the `jobs` table and seeds initial data from `public/jobs.json` on first run

## Getting Started

### Prerequisites

- **Node.js 24+** (required for built-in `node:sqlite`)

### Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```

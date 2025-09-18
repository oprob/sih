# SIH Timetable – Intelligent Timetable Scheduling (Prototype)

A full-stack prototype for intelligent timetable scheduling (SIH 2025).

Tech stack:
- Backend: Node.js, Express, CORS
- Frontend: React (Vite), TailwindCSS

## Project Structure

```
sih-timetable/
  backend/        # Express API + solver
  frontend/       # React app (Vite) + Tailwind UI
```

## Getting Started

Prerequisites:
- Node.js 18+

### 1) Install dependencies

In two terminals (or sequentially):

```
cd sih-timetable/backend
npm install

cd ../frontend
npm install
```

### 2) Run backend

```
cd sih-timetable/backend
npm run dev
```

This starts the API on `http://localhost:4000`.

### 3) Run frontend

```
cd sih-timetable/frontend
npm run dev
```

Open the printed local URL (typically `http://localhost:5173`).

## API Endpoints

- `GET /api/health` – server status
- `GET /api/sample` – sample dataset for quick testing
- `POST /api/solve` – generate optimized timetables

The solver enforces:
- No clashes: room, faculty, batch
- Faculty max per day/week
- Room type (lab/lecture) constraints
- Fixed slots honored
- Optional scoring: spread sessions + morning bias

## Frontend Features

- Login (role-based: admin/faculty)
- Dashboard to manage rooms, subjects, batches, faculty, constraints
- Generator to produce multiple timetable options
- Timetable grid view (per-batch)
- Approve a solution, export as PDF/Excel

## Notes

- This is a prototype with a heuristic/backtracking hybrid. For large datasets, increase solver limits or add better heuristics.
- TailwindCSS is preconfigured for styling.


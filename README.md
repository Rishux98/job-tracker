# JobTrackr

A full-stack job application tracker built with the MERN stack. Track every application on a drag-and-drop Kanban board and see how your job search is going with a stats dashboard.

## Features

- **Authentication:** register and log in with JWT; passwords hashed with bcrypt
- **Kanban board:** Wishlist → Applied → Interview → Offer → Rejected, with drag and drop
- **Job details:** company, role, location, salary, job type, link, description, notes
- **Search:** filter by company, role or location
- **Stats dashboard:** counts by status, response rate, and applications per month
- **Automatic dates:** the applied date is set when a job moves to *Applied*

## Tech stack

| Layer    | Tech |
|----------|------|
| Frontend | React (Vite), React Router, Axios, @hello-pangea/dnd, Recharts |
| Backend  | Node.js, Express 5, Mongoose, JWT, express-validator |
| Database | MongoDB |

## Project structure

```
job-tracker/
├── client/                # React app
│   └── src/
│       ├── components/    # Navbar, JobCard, JobModal, ProtectedRoute
│       ├── context/       # AuthContext (login state)
│       ├── pages/         # AuthPage, Board, Stats
│       └── api.js         # Axios instance + constants
└── server/                # Express API
    └── src/
        ├── config/        # MongoDB connection
        ├── controllers/   # auth + job logic
        ├── middleware/    # JWT guard, validation, error handler
        ├── models/        # User, Job
        └── routes/
```

## Getting started

You need Node.js 20+ and MongoDB, either installed locally or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

```bash
# 1. Backend
cd server
npm install
cp .env.example .env      # then set MONGO_URI and JWT_SECRET
npm run dev               # http://localhost:5000

# 2. Frontend (in a second terminal)
cd client
npm install
npm run dev               # http://localhost:5173
```

## API

All `/api/jobs` routes need an `Authorization: Bearer <token>` header.

| Method | Route                  | Description |
|--------|------------------------|-------------|
| POST   | `/api/auth/register`   | Create an account |
| POST   | `/api/auth/login`      | Log in, returns a JWT |
| GET    | `/api/auth/me`         | Current user |
| GET    | `/api/jobs`            | List jobs (`?search=&status=&jobType=`) |
| POST   | `/api/jobs`            | Create a job |
| GET    | `/api/jobs/:id`        | Get one job |
| PATCH  | `/api/jobs/:id`        | Update a job |
| PATCH  | `/api/jobs/:id/move`   | Move a job to a column and position (drag and drop) |
| DELETE | `/api/jobs/:id`        | Delete a job |
| GET    | `/api/jobs/stats`      | Dashboard stats |

## Roadmap

- [ ] Resume upload (PDF) and AI match score against the job description
- [ ] Interview reminders by email
- [ ] Deploy: Vercel (client) + Render (server) + MongoDB Atlas

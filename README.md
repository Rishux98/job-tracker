# JobTrackr

**Live demo: [job-trackrz.vercel.app](https://job-trackrz.vercel.app)**

A full-stack job application tracker built with the MERN stack. Track every application on a drag-and-drop Kanban board, score your resume against each job description with AI, and see how your job search is going on a stats dashboard.

> The backend runs on Vercel's free plan, so the first request after a quiet period can take a few seconds.

## Screenshots

![Dashboard](docs/screenshots/dashboard.png)

| Kanban board | Resume match for a job |
|---|---|
| ![Board](docs/screenshots/board.png) | ![Resume match](docs/screenshots/job-match.png) |
| **Stats** | **Resume** |
| ![Stats](docs/screenshots/stats.png) | ![Resume](docs/screenshots/resume.png) |
| **Dark mode** | **Landing page** |
| ![Board in dark mode](docs/screenshots/board-dark.png) | ![Landing page](docs/screenshots/landing.png) |

<p align="center"><img src="docs/screenshots/phone-board.png" alt="Board on a phone" width="260"></p>

<sub>Screenshots use sample data.</sub>

## Features

- **Authentication:** email + password (bcrypt, JWT) or **Sign in with Google** through Firebase Authentication; the backend verifies the Firebase ID token and links it to an existing account with the same email
- **Kanban board:** Wishlist → Applied → Interview → Offer → Rejected, with drag and drop
- **Job details:** company, role, location, salary, job type, link, description, notes
- **Search:** filter by company, role or location
- **Dashboard:** greeting, stat cards (total, applied this week, interviews, offers, response rate), recent activity and upcoming interviews
- **Interview dates:** add a date and time to a job in *Interview*; it shows on the card and the dashboard
- **Stats page:** counts by status, response rate, applications per month, pipeline funnel, resume match vs replies, job types
- **Resume insights:** skills detected in your resume, average match score, and the skills your jobs ask for most that your resume is missing
- **Design:** landing page, sidebar layout, light and dark mode, and a phone layout with a bottom tab bar
- **Automatic dates:** the applied date is set when a job moves to *Applied*
- **Resume upload:** upload your resume as a PDF; the server reads the text out of it
- **AI match score:** Claude compares your resume with a job description and returns a 0–100 score, the skills you have and are missing, and tips to improve your resume
- **Free fallback:** when no Claude API key is set up, a keyword-based matcher gives a score instead

## Tech stack

| Layer    | Tech |
|----------|------|
| Frontend | React (Vite), React Router, Axios, @hello-pangea/dnd, lucide-react, Firebase Auth |
| Backend  | Node.js, Express 5, Mongoose, JWT, express-validator, Multer, pdf-parse, jose (Firebase token check) |
| AI       | Claude API (`@anthropic-ai/sdk`) with structured JSON output |
| Database | MongoDB |

## Project structure

```
job-tracker/
├── client/                # React app
│   └── src/
│       ├── components/    # AppLayout (sidebar + top bar), JobCard, JobModal, ui, ProtectedRoute
│       ├── context/       # AuthContext (login state)
│       ├── pages/         # Landing, AuthPage, Dashboard, Board, Stats, Resume
│       └── api.js         # Axios instance + constants
└── server/                # Express API
    └── src/
        ├── config/        # MongoDB connection
        ├── controllers/   # auth + job logic
        ├── middleware/    # JWT guard, validation, error handler
        ├── models/        # User, Job
        ├── routes/
        ├── services/      # aiMatch (Claude API)
        └── utils/         # keywordMatch (free fallback)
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

### Google sign-in with Firebase (optional)

1. In the [Firebase Console](https://console.firebase.google.com/), create a project.
2. Go to **Authentication → Sign-in method** and enable **Google**.
3. In **Project settings → Your apps**, add a **Web app** and copy its config values.
4. Create `client/.env` with `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID` and `VITE_FIREBASE_APP_ID` (see `client/.env.example`).
5. Add `FIREBASE_PROJECT_ID=...` to `server/.env`, then restart both.
6. When you deploy, add your live frontend domain under **Authentication → Settings → Authorized domains**.

Firebase only handles the Google popup. Users and data stay in MongoDB, and the app keeps using its own JWT. Without these settings, the Google button is hidden and email login works as before.

### AI matching (optional)

Without any setup, resume matching uses the free keyword matcher. For the AI analysis, give the server Claude API credentials in one of two ways:

- **On your own computer:** run `ant auth login` once (signs in to a Claude Console account in the browser).
- **Or with an API key** (needed when you deploy): create one at [platform.claude.com](https://platform.claude.com) and add `ANTHROPIC_API_KEY=...` to `server/.env`.

Each analysis is one Claude API call, which is billed to that Console account. Users are limited to 10 analyses per 10 minutes. Set `AI_MATCHING=off` to always use the keyword matcher.

## Deployment

| Part | Host | Notes |
|------|------|-------|
| Frontend | [Vercel](https://vercel.com) | Root directory `client`. `client/vercel.json` sends every route to `index.html` so page refreshes work. |
| Backend | Vercel | A second Vercel project with root directory `server`. `server/api/index.js` and `server/vercel.json` run the Express app as a serverless function. |
| Database | MongoDB Atlas | Network Access must allow `0.0.0.0/0`, because Vercel's IP addresses change. |

Environment variables:

- **Backend project:** `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL` (the frontend URL; several URLs can be separated by commas), `FIREBASE_PROJECT_ID`, and optionally `ANTHROPIC_API_KEY`.
- **Frontend project:** `VITE_API_URL` (the backend URL followed by `/api`) and the four `VITE_FIREBASE_*` values.
- **Firebase:** add the frontend domain under Authentication → Settings → Authorized domains, or Google sign-in is refused.

The server also runs anywhere Node 22 runs (for example a Render web service: root `server`, build `npm install`, start `npm start`, health check `/api/health`).

## API

All `/api/jobs` and `/api/resume` routes need an `Authorization: Bearer <token>` header.

| Method | Route                  | Description |
|--------|------------------------|-------------|
| POST   | `/api/auth/register`   | Create an account |
| POST   | `/api/auth/login`      | Log in, returns a JWT |
| POST   | `/api/auth/google`     | Log in with a Firebase ID token (`idToken`) from Google sign-in, returns a JWT |
| GET    | `/api/auth/me`         | Current user |
| GET    | `/api/jobs`            | List jobs (`?search=&status=&jobType=`) |
| POST   | `/api/jobs`            | Create a job |
| GET    | `/api/jobs/:id`        | Get one job |
| PATCH  | `/api/jobs/:id`        | Update a job |
| PATCH  | `/api/jobs/:id/move`   | Move a job to a column and position (drag and drop) |
| DELETE | `/api/jobs/:id`        | Delete a job |
| GET    | `/api/jobs/stats`      | Dashboard stats |
| POST   | `/api/jobs/:id/match`  | Compare your resume with this job's description |
| GET    | `/api/resume`          | Your uploaded resume |
| POST   | `/api/resume`          | Upload a resume (PDF, field name `resume`, max 4 MB) |
| DELETE | `/api/resume`          | Delete your resume |

## Roadmap

- [x] Resume upload (PDF) and AI match score against the job description
- [ ] Interview reminders by email
- [x] Deploy: Vercel (client and server) + MongoDB Atlas

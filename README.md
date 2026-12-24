# JobTrack – Job Application Management System

A full-stack MERN (MongoDB Atlas, Express.js, React.js, Node.js) application for tracking and managing job applications with JWT authentication, secure password hashing, validation, and a clean responsive interface.

## Tech Stack

- **Frontend:** React.js (Vite), React Router, Axios, Lucide Icons, Modern CSS
- **Backend:** Node.js, Express.js, Mongoose, Helmet, CORS, Morgan, Express Validator, Express Rate Limit
- **Database:** MongoDB Atlas
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcryptjs` password hashing, environment-based secret management

## Project Structure

```text
JobTracker/
├── .editorconfig
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       │   └── db.js
│       ├── controllers/
│       │   └── authController.js
│       ├── middleware/
│       │   ├── authMiddleware.js
│       │   ├── errorHandler.js
│       │   └── validate.js
│       ├── models/
│       │   └── User.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   └── healthRoutes.js
│       ├── utils/
│       │   ├── ApiError.js
│       │   ├── asyncHandler.js
│       │   └── token.js
│       └── validators/
│           └── authValidators.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── public/
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── assets/
        ├── components/
        │   ├── common/
        │   └── layout/
        ├── context/
        ├── hooks/
        ├── pages/
        ├── routes/
        ├── services/
        │   └── api.js
        ├── styles/
        │   └── index.css
        └── utils/
```

## Prerequisites

- **Node.js** (v18+ recommended)
- **npm** (v9+ recommended)
- **Git**
- **MongoDB Atlas** account and cluster connection string

> **Windows PowerShell Note:** If running `npm` fails with an execution policy error (`npm.ps1 cannot be loaded`), use `npm.cmd` instead (for example, `npm.cmd install`).

## Environment Configuration

Never commit real `.env` files or credentials to version control.

1. **Backend** — copy `backend/.env.example` to `backend/.env` and fill in your values:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: A strong random secret key for signing JWT tokens
   - `CLIENT_URL`: Frontend origin for CORS (default: `http://localhost:5173`)
2. **Frontend** — copy `frontend/.env.example` to `frontend/.env`:
   - `VITE_API_BASE_URL`: Backend API base URL (default: `/api` using the Vite dev proxy)

## MongoDB Atlas Configuration

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a project and cluster (the free **M0** tier works for development).
2. Under **Database Access**, create a database user with a strong password and **Read and write to any database** permissions.
3. Under **Network Access**, add your current IP address (avoid `0.0.0.0/0` in production).
4. Click **Connect** on your cluster → **Drivers** → copy the `mongodb+srv://...` connection string.
5. Copy `backend/.env.example` to `backend/.env` and update:
   - `MONGODB_URI`: Paste your Atlas connection string with your username, password, and database name (e.g., `jobtrack`).
   - `JWT_SECRET`: Generate a strong random secret locally:
     ```bash
     node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
     ```
   - `CLIENT_URL`: `http://localhost:5173` (default for local Vite dev server).

> Never commit `backend/.env` or share database credentials.

## Getting Started

```bash
# 1. Install backend dependencies and run dev server
cd backend
npm.cmd install
npm.cmd run dev

# 2. In a second terminal, install frontend dependencies and run dev server
cd frontend
npm.cmd install
npm.cmd run dev
```

## API Endpoints

### Health Check
- `GET /api/health` — Returns API service status and live MongoDB connection state (`200` when connected, `503` when disconnected).

### Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user account and receive a JWT |
| `POST` | `/api/auth/login` | Public | Authenticate with email/password and receive a JWT |
| `GET` | `/api/auth/me` | Protected (`Bearer <token>`) | Return the currently authenticated user profile |

#### Registration Request Body (`POST /api/auth/register`)
```json
{
  "name": "Alex Doe",
  "email": "alex@example.com",
  "password": "Password123"
}
```
Validation rules:
- `name`: 2–100 characters
- `email`: valid email address (normalized to lowercase)
- `password`: 8–128 characters, must contain uppercase, lowercase, and a number

Responses: `201 Created` (with `{ token, user }`), `400 Bad Request` (validation errors), `409 Conflict` (duplicate email).

#### Login Request Body (`POST /api/auth/login`)
```json
{
  "email": "alex@example.com",
  "password": "Password123"
}
```
Responses: `200 OK` (with `{ token, user }`), `400 Bad Request` (validation errors), `401 Unauthorized` (invalid credentials).

#### Protected Profile (`GET /api/auth/me`)
Send header: `Authorization: Bearer <token>`

Responses: `200 OK` (with `{ user }`), `401 Unauthorized` (missing, invalid, or expired token, or deleted user).

## Development Phases

- [x] **Phase 1:** Workspace inspection, project folder structure, base configuration, error-handling skeleton, and documentation
- [x] **Phase 2:** Dependency installation, `User` model (`bcryptjs`), JWT middleware, auth controllers/routes (`/register`, `/login`, `/me`), validation, and error handling *(live MongoDB Atlas verification pending user credentials)*
- [ ] **Phase 3:** Job application backend API (schema, full CRUD, filtering/search/sorting/pagination, stats, validation)
- [ ] **Phase 4:** Frontend design system, routing, auth context, and Login/Register pages
- [ ] **Phase 5:** Dashboard, job applications table/list, create/edit/delete flows, filters, and analytics UI
- [ ] **Phase 6:** End-to-end verification, polish, and deployment readiness

## Security Practices

- Passwords are hashed with `bcryptjs` and never returned in API responses.
- Protected endpoints require a valid JWT token.
- Database credentials and secrets are loaded exclusively from environment variables (`.env`).
- `.gitignore` excludes all local `.env` files and `node_modules`.
- Security HTTP headers (`helmet`), CORS origin restriction, and centralized error handling (hiding stack traces in production) are configured in Express.

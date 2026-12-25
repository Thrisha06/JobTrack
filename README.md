# JobTrack – Job Application Management System

JobTrack is a full-stack MERN (MongoDB Atlas, Express.js, React.js, Node.js) web application for organizing, tracking, and analyzing personal job applications. It combines JWT-authenticated REST APIs, MongoDB aggregation-based dashboard analytics, and a modern, responsive React interface designed around a navy blue, white, and light gray SaaS palette.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Installation & Local Setup](#installation--local-setup)
- [Environment Configuration](#environment-configuration)
- [MongoDB Atlas Configuration](#mongodb-atlas-configuration)
- [API Documentation](#api-documentation)
- [Testing & Build Results](#testing--build-results)
- [Security Practices](#security-practices)
- [Known Limitations](#known-limitations)
- [Application Screenshots](#application-screenshots)

---

## Features

- **JWT Authentication & Session Management:** User registration, login, protected routes, live session hydration via `/api/auth/me`, automatic logout on `401` responses, and `bcryptjs` password hashing.
- **Job Application CRUD:** Create, view, edit, and delete job applications with per-user ownership enforcement (users can only access and mutate their own records).
- **Status Tracking:** Track applications across four canonical stages: `Applied`, `Interview`, `Offer`, and `Rejected`, rendered with color-coded status badges.
- **Search, Filtering, Sorting & Pagination:**
  - Debounced search across company name, job title, and location.
  - Filter by status and job type (`Full-time`, `Part-time`, `Contract`, `Internship`, `Freelance`, `Remote`), synced with URL query parameters.
  - Sort by date added, application date, or company name (ascending/descending).
  - Server-side pagination with configurable limits.
- **Dashboard Analytics:**
  - Live KPI cards (Total, Applied, Interview, Offer, Rejected) linking directly into filtered application views.
  - Interactive SVG donut chart for status distribution with hover highlights and percentages.
  - Interactive SVG column chart for chronological monthly application trends with tooltips.
  - Five most recent job applications with quick detail inspection.
- **Responsive SaaS UI:** Fixed navy sidebar on desktop, slide-out navigation drawer on mobile, responsive data table converting to stacked cards on small screens, accessible modals, delete confirmation dialogs, inline client/server validation errors, loading states, empty states, and toast notifications.

---

## Tech Stack

Versions listed below reflect the packages currently installed in `backend/` and `frontend/`.

### Frontend
| Technology | Installed Version | Purpose |
| :--- | :--- | :--- |
| React | `18.3.1` | Component-based UI |
| Vite | `6.4.6` | Dev server, proxy, and production bundling |
| React Router DOM | `7.18.8` | Client-side routing and protected routes |
| Axios | `1.23.0` | HTTP client with JWT interceptors |
| Lucide React | `0.469.0` | UI icon library |
| Native SVG & CSS | — | Interactive charts and responsive navy SaaS theme |

### Backend
| Technology | Installed Version | Purpose |
| :--- | :--- | :--- |
| Node.js | `>= 20.19.0` *(tested on `v24.12.0`)* | JavaScript runtime (`--watch` dev mode) |
| Express.js | `4.22.3` | REST API framework |
| Mongoose / MongoDB Driver | `9.13.6` / `7.9.1` | ODM, schemas, validation, and Atlas aggregation |
| jsonwebtoken | `9.0.3` | JWT signing and verification |
| bcryptjs | `2.4.3` | Password hashing (12 salt rounds) |
| express-validator | `7.3.2` | Request body, param, and query validation |
| helmet | `8.3.1` | HTTP security headers |
| cors | `2.8.6` | Origin-restricted CORS |
| express-rate-limit | `7.5.1` | API and auth brute-force rate limiting |
| morgan | `1.12.1` | Development request logging |
| dotenv | `16.6.1` | Environment variable loading |

---

## Prerequisites

- **Node.js `>= 20.19.0`** (required by `mongoose@9.13.6`; verified locally on `v24.12.0`)
- **npm** (verified locally on `11.6.2`)
- **Git**
- **MongoDB Atlas** account and cluster

> **Windows PowerShell Note:** If running `npm` fails with an execution policy error (`npm.ps1 cannot be loaded`), use `npm.cmd` instead (for example, `npm.cmd install`, `npm.cmd run dev`).

---

## System Architecture

```mermaid
flowchart LR
    User["Browser / Mobile User"] --> Frontend["React + Vite Frontend (localhost:5173)"]
    Frontend -->|"Axios + Bearer JWT (/api)"| Proxy["Vite Dev Proxy (/api -> :5000)"]
    Proxy --> Express["Express REST API (localhost:5000)"]

    subgraph Backend["Backend Middleware & Modules"]
        Express --> Security["helmet, cors, rate-limit, morgan"]
        Security --> AuthMW["JWT Auth Middleware (protect)"]
        Security --> Validators["express-validator + validate"]
        AuthMW --> Controllers["Auth, Job & Dashboard Controllers"]
        Validators --> Controllers
        Controllers --> Errors["Centralized Error Handler"]
    end

    Controllers --> Mongoose["Mongoose 9 ODM (db.js)"]
    Mongoose -->|"TLS / mongodb+srv"| Atlas[("MongoDB Atlas (jobtrack DB)")]
```

---

## Project Structure

```text
JobTracker/
├── .editorconfig
├── .gitignore
├── README.md
├── docs/
│   └── screenshots/
│       ├── 01-login.png
│       ├── 02-register.png
│       ├── 03-dashboard.png
│       ├── 04-applications.png
│       ├── 05-add-application.png
│       ├── 06-edit-application.png
│       ├── 07-application-details.png
│       └── 08-mobile-view.png
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── src/
│   │   ├── app.js                     # Express app, middleware & route mounting
│   │   ├── server.js                  # Entry point (env -> MongoDB -> HTTP server)
│   │   ├── config/
│   │   │   └── db.js                  # Reusable Mongoose connection & URI sanitizer
│   │   ├── controllers/
│   │   │   ├── authController.js      # Register, login, and /me handlers
│   │   │   ├── dashboardController.js # $facet aggregation for dashboard stats
│   │   │   └── jobController.js       # Job CRUD, filtering, search, sorting & paging
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js      # Bearer JWT verification (protect)
│   │   │   ├── errorHandler.js        # 404 & centralized error mapping
│   │   │   └── validate.js            # Validation error formatter (400 JSON)
│   │   ├── models/
│   │   │   ├── Job.js                 # Job schema, enums, indexes & toJSON transform
│   │   │   └── User.js                # User schema, bcrypt pre-save hook & methods
│   │   ├── routes/
│   │   │   ├── authRoutes.js          # /api/auth routes + auth rate limiter
│   │   │   ├── dashboardRoutes.js     # /api/dashboard/stats route
│   │   │   ├── healthRoutes.js        # /api/health live DB state route
│   │   │   └── jobRoutes.js           # /api/jobs protected CRUD routes
│   │   ├── utils/
│   │   │   ├── ApiError.js            # Operational HTTP error class
│   │   │   ├── asyncHandler.js        # Async error forwarding wrapper
│   │   │   └── token.js               # JWT sign/verify helpers
│   │   └── validators/
│   │       ├── authValidators.js      # Register & login validation chains
│   │       └── jobValidators.js       # Job create, update, ID & query validation
│   └── tests/
│       ├── dashboard.integration.test.js
│       ├── dashboard.unit.test.js
│       ├── jobs.integration.test.js
│       └── jobs.unit.test.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js                 # Dev server & /api proxy configuration
    ├── public/
    └── src/
        ├── App.jsx                    # Router, providers & route guards
        ├── main.jsx                   # React root mount
        ├── assets/
        ├── components/
        │   ├── common/                # AlertBanner, ConfirmDialog, EmptyState, LoadingState, Modal, StatusBadge
        │   ├── dashboard/             # StatCard, StatusDistributionChart, MonthlyTrendsChart
        │   ├── jobs/                  # JobDetailModal, JobFormModal
        │   └── layout/                # AppLayout, Sidebar
        ├── context/
        │   ├── AuthContext.jsx        # Session hydration, login, register & logout
        │   └── ToastContext.jsx       # Toast notification provider
        ├── hooks/
        │   └── useDebounce.js         # Debounced search hook
        ├── pages/
        │   ├── ApplicationsPage.jsx   # List, filters, sorting, pagination & CRUD modals
        │   ├── DashboardPage.jsx      # KPI cards, charts & recent applications
        │   ├── LoginPage.jsx          # Sign-in page
        │   └── RegisterPage.jsx       # Account registration page
        ├── routes/
        │   ├── ProtectedRoute.jsx     # Guards authenticated routes
        │   └── PublicOnlyRoute.jsx    # Redirects authenticated users away from auth pages
        ├── services/
        │   ├── api.js                 # Axios instance, Bearer interceptor & 401 handler
        │   ├── authService.js         # Auth API calls
        │   ├── dashboardService.js    # Dashboard stats API call
        │   └── jobService.js          # Job CRUD API calls
        ├── styles/
        │   └── index.css              # Design tokens, layout & responsive styles
        └── utils/
            ├── constants.js           # Statuses, job types, sort options & colors
            ├── formatters.js          # Dates, initials, URL check & API error parser
            └── validators.js          # Client-side form validation
```

---

## Installation & Local Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd JobTracker
```

### 2. Backend Setup

**Standard shell (bash / zsh):**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB Atlas URI and JWT_SECRET
npm run dev
```

**Windows PowerShell (`npm.cmd`):**
```powershell
cd backend
npm.cmd install
Copy-Item .env.example .env
# Edit .env with your MongoDB Atlas URI and JWT_SECRET
npm.cmd run dev
```

The backend runs on `http://localhost:5000` (using Node's native `--watch` mode). For non-watching execution, run `npm start` / `npm.cmd start`.

### 3. Frontend Setup

In a second terminal:

**Standard shell (bash / zsh):**
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

**Windows PowerShell (`npm.cmd`):**
```powershell
cd frontend
npm.cmd install
Copy-Item .env.example .env
npm.cmd run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:5000` during local development (configured in `frontend/vite.config.js`).

### 4. Production Build (Frontend)

```powershell
cd frontend
npm.cmd run build
npm.cmd run preview
```

---

## Environment Configuration

Real `.env` files are excluded from Git by `.gitignore`. Copy the provided `.env.example` templates and replace placeholder values locally.

### Backend (`backend/.env.example`)

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# MongoDB Atlas Connection String
# Replace placeholders with your actual Atlas database credentials
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/jobtrack?retryWrites=true&w=majority

# JWT Configuration
# Generate a strong random secret (e.g. node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d

# CORS Allowed Origin
CLIENT_URL=http://localhost:5173
```

Generate a cryptographically strong `JWT_SECRET` locally:

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Frontend (`frontend/.env.example`)

```env
# Frontend API Base URL
# Using /api leverages the Vite dev server proxy to http://localhost:5000
VITE_API_BASE_URL=/api
```

Never place database credentials, `MONGODB_URI`, or `JWT_SECRET` inside any `frontend/` file or `VITE_*` variable.

---

## MongoDB Atlas Configuration

1. Create a MongoDB Atlas project and cluster (for example, `JobTrack`; the free **M0** tier works for development).
2. **Database Access (Least Privilege):**
   - Create a dedicated database user with a strong password.
   - Instead of granting global cluster-wide admin rights, assign a **Specific Privilege**:
     - Role: **`readWrite`**
     - Database: **`jobtrack`**
3. **Network Access (IP Allowlisting):**
   - Add your **current public IP address** to the Atlas IP Access List.
   - Avoid leaving `0.0.0.0/0` open in production environments.
4. **Connection String:**
   - Click **Connect → Drivers** (Node.js) and copy the `mongodb+srv://...` URI.
   - URL-encode special characters in your password (e.g., `@` → `%40`, `#` → `%23`, `:` → `%3A`).
   - Set the database path to `/jobtrack` and save the URI in `backend/.env` as `MONGODB_URI`.
5. **Verify Live Connection:**
   - Start the backend (`npm.cmd run dev`) and confirm the startup log shows the cluster host and database `jobtrack`.
   - Call `GET http://localhost:5000/api/health` and confirm HTTP `200` with `"database": "connected"`.

---

## API Documentation

Base URL (local): `http://localhost:5000`

All `/api` routes are guarded by a general rate limit (**200 requests / 15 minutes** per IP). `POST /api/auth/register` and `POST /api/auth/login` additionally enforce a stricter auth rate limit (**20 requests / 15 minutes** per IP). JSON request bodies are limited to `10kb`.

Error responses follow a consistent envelope:

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [{ "field": "email", "message": "Please provide a valid email address." }]
}
```

### Health Check

| Method | Endpoint | Access | Description | Responses |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns service status and live Mongoose connection state | `200` (connected), `503` (disconnected) |

### Authentication (`/api/auth`)

| Method | Endpoint | Access | Description | Responses |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Create user account, hash password, return JWT and user | `201`, `400`, `409` (duplicate email), `429` |
| `POST` | `/api/auth/login` | Public | Verify credentials and return JWT and user | `200`, `400`, `401`, `429` |
| `GET` | `/api/auth/me` | Protected (`Bearer`) | Return the currently authenticated user profile | `200`, `401` |

**Registration rules (`POST /api/auth/register`):**
- `name`: required string, 2–100 characters
- `email`: required valid email (normalized to lowercase)
- `password`: required string, 8–128 characters, must contain at least one uppercase letter, one lowercase letter, and one number

**Login body (`POST /api/auth/login`):** `{ "email": "...", "password": "..." }`

### Job Applications (`/api/jobs`)

All `/api/jobs` routes require `Authorization: Bearer <token>`. Every query, update, and delete is strictly scoped to `req.user._id` (returns `404` for both missing IDs and IDs owned by another user).

| Method | Endpoint | Access | Description | Responses |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/jobs` | Protected (`Bearer`) | Create a job application for the logged-in user | `201`, `400`, `401` |
| `GET` | `/api/jobs` | Protected (`Bearer`) | List logged-in user's applications with filtering, search, sorting, and pagination | `200`, `400`, `401` |
| `GET` | `/api/jobs/:id` | Protected (`Bearer`) | Retrieve a single application by MongoDB `ObjectId` | `200`, `400`, `401`, `404` |
| `PUT` | `/api/jobs/:id` | Protected (`Bearer`) | Update an application owned by the logged-in user | `200`, `400`, `401`, `404` |
| `PATCH` | `/api/jobs/:id` | Protected (`Bearer`) | Partially update an application owned by the logged-in user | `200`, `400`, `401`, `404` |
| `DELETE` | `/api/jobs/:id` | Protected (`Bearer`) | Delete an application owned by the logged-in user | `200`, `400`, `401`, `404` |

**`GET /api/jobs` Query Parameters:**
- `status`: `Applied` | `Interview` | `Offer` | `Rejected`
- `jobType`: `Full-time` | `Part-time` | `Contract` | `Internship` | `Freelance` | `Remote`
- `search`: optional string (max 100 chars; regex-escaped match on `companyName`, `jobTitle`, `location`)
- `sort`: `newest` *(default)* | `oldest` | `applicationDate_desc` | `applicationDate_asc` | `company_asc` | `company_desc`
- `page`: positive integer *(default `1`)*
- `limit`: integer `1`–`100` *(default `20`; frontend requests `10`)*

**Job Payload Fields (`POST` / `PUT` / `PATCH`):**
- `companyName` *(required on create, 1–150 chars)*
- `jobTitle` *(required on create, 1–150 chars)*
- `location` *(optional, max 150 chars)*
- `jobType` *(optional, default `Full-time`)*
- `salary` *(optional string, max 100 chars)*
- `applicationDate` *(optional ISO 8601 date, default current date)*
- `status` *(optional, default `Applied`)*
- `jobDescription` *(optional, max 5000 chars)*
- `jobLink` *(optional `http://` or `https://` URL, max 2048 chars)*

Updates require at least one valid updatable field; `user` in request bodies is always ignored.

### Dashboard Analytics (`/api/dashboard`)

| Method | Endpoint | Access | Description | Responses |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/stats` | Protected (`Bearer`) | Aggregated stats for the logged-in user (`$facet` pipeline) | `200`, `401` |

**Response (`200 OK`):**

```json
{
  "success": true,
  "data": {
    "summary": {
      "totalApplications": 7,
      "applied": 3,
      "interview": 2,
      "offer": 1,
      "rejected": 1
    },
    "statusDistribution": [
      { "status": "Applied", "count": 3, "percentage": 42.9 },
      { "status": "Interview", "count": 2, "percentage": 28.6 },
      { "status": "Offer", "count": 1, "percentage": 14.3 },
      { "status": "Rejected", "count": 1, "percentage": 14.3 }
    ],
    "monthlyTrends": [
      { "year": 2026, "month": 10, "monthKey": "2026-10", "label": "Oct 2026", "count": 2 }
    ],
    "recentApplications": []
  }
}
```

When a user has no applications, all summary counts and distribution percentages return `0`, and `monthlyTrends` / `recentApplications` return `[]`.

---

## Testing & Build Results

### Automated Backend Test Commands

```powershell
cd backend
npm.cmd test                  # Unit & auth-guard tests (no database required)
npm.cmd run test:integration  # Live MongoDB Atlas CRUD, ownership & dashboard tests
```

### Verified Results

- **Phase 4 Backend Verification Run:** **54 passed, 0 failed**
  - Unit & auth-guard tests (`npm.cmd test`): **23 passed** (`jobs.unit.test.js`: 17, `dashboard.unit.test.js`: 6)
  - Authentication verification checks: **19 passed**
  - Live MongoDB Atlas integration tests (`npm.cmd run test:integration`): **12 passed** (`jobs.integration.test.js`: 8, `dashboard.integration.test.js`: 4) — integration suites clean up only the exact test users and jobs they create.
- **Manual Functional & Mobile Testing:** Verified user registration/login flows, protected route navigation, dashboard KPI/chart updates, job CRUD modals, search/filter/sort/pagination, and responsive mobile layout.
- **Frontend Production Build (`npm.cmd run build`):** Succeeded with **Vite production build in `6.92 seconds`**.

---

## Security Practices

- **Password Hashing:** `bcryptjs` with `12` salt rounds via an async Mongoose `pre('save')` hook; `password` uses `select: false` and is stripped in `toJSON`.
- **JWT Enforcement:** `token.js` fails closed if `JWT_SECRET` is missing or shorter than 16 characters (no hardcoded fallback secret). Protected routes verify the `Bearer` token and confirm the user still exists in MongoDB.
- **Authorization & Ownership Isolation:** Every job query/update/delete and dashboard aggregation filters by `req.user._id`. Request payloads use explicit field allow-listing to prevent mass assignment or ownership spoofing. Missing and unauthorized resource IDs both return `404`.
- **Input Validation & Safe Rendering:** Server-side `express-validator` chains mirror frontend validation; search terms are regex-escaped; `jobLink` accepts only `http://` and `https://` URLs on both backend and frontend.
- **HTTP Hardening:** `helmet`, origin-restricted `cors`, API and auth rate limiters, `10kb` JSON body limit, and stack traces hidden outside `development`.
- **Credential Hygiene:** `backend/.env` and `frontend/.env` are excluded via `.gitignore`. `backend/src/config/db.js` validates against placeholder values and redacts any `mongodb://` or `mongodb+srv://` URI before logging or throwing errors.

---

## Known Limitations

- **Intermittent MongoDB Atlas Connectivity on Dynamic IPs:** When the local machine's public IP address changes, MongoDB Atlas rejects connections (commonly with TLS `SSL alert number 80` / server selection timeout) until the new IP is added to the Atlas IP Access List.
- **JWT Storage in `localStorage`:** Tokens are stored in `localStorage` (`jobtrack_token`) to match the existing Bearer-token API. For stricter XSS resistance in production, consider migrating to `HttpOnly; Secure; SameSite` cookies.
- **No Automated Browser E2E Suite:** End-to-end UI verification was performed manually; automated Playwright/Cypress tests are not configured.
- **Offline Font Fallback:** The `Inter` web font loads from Google Fonts and falls back to system sans-serif fonts when offline.
- **No Production Deployment Configured:** Hosting URLs, CI/CD pipelines, and production environment secrets are not set up in this repository.

---

## Application Screenshots

### Login
![JobTrack Login Page](docs/screenshots/01-login.png)

### Register
![JobTrack Register Page](docs/screenshots/02-register.png)

### Dashboard
![JobTrack Dashboard](docs/screenshots/03-dashboard.png)

### Job Applications
![JobTrack Applications List](docs/screenshots/04-applications.png)

### Add Application
![JobTrack Add Application Modal](docs/screenshots/05-add-application.png)

### Edit Application
![JobTrack Edit Application Modal](docs/screenshots/06-edit-application.png)

### Application Details
![JobTrack Application Details Modal](docs/screenshots/07-application-details.png)

### Mobile View
![JobTrack Mobile Responsive View](docs/screenshots/08-mobile-view.png)
## Code0 Usage Documentation

Code0 was used for project architecture planning, frontend API error handling, and backend authentication and security review.

For detailed contributions, independent verification, testing results, and outcomes, refer to the [Code0 Usage Documentation](docs/CODE0_USAGE.md).
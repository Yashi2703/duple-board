# ProjectFlow – Project Management & Collaboration Tool

A full-stack Kanban-style project management application built with Node.js, Express, React, and MongoDB.

## Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Node.js, Express.js, MongoDB (Mongoose), JWT |
| **Frontend** | React 18, Redux Toolkit, Vite, @hello-pangea/dnd |
| **Database** | MongoDB 6+ |
| **Auth** | JWT (access + refresh token rotation) |
| **API Docs** | Swagger/OpenAPI 3.0 at `/api-docs` |

## Prerequisites

- **Node.js** >= 18.0.0
- **MongoDB** >= 6.0 (local instance or Atlas)
- **npm** >= 9.0.0

## Getting Started

### 1. Clone & Install

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure Environment

```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

**Key environment variables:**

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | Server port |
| `MONGODB_URI` | `mongodb://localhost:27017/project_management` | MongoDB connection string |
| `JWT_SECRET` | (change!) | Secret key for JWT signing |
| `JWT_ACCESS_EXPIRY` | `15m` | Access token lifetime |
| `JWT_REFRESH_EXPIRY` | `7d` | Refresh token lifetime |
| `CLIENT_URL` | `http://localhost:5173` | Frontend URL (for CORS) |

### 3. Run Development Servers

```bash
# Terminal 1 – Backend
cd server
npm run dev

# Terminal 2 – Frontend
cd client
npm run dev
```

- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:5173
- **API Docs**: http://localhost:5000/api-docs
- **Health Check**: http://localhost:5000/api/v1/health

### 4. Production Build

```bash
cd client
npm run build  # Outputs to dist/
```

## Project Structure

```
├── server/                 # Express.js backend
│   ├── src/
│   │   ├── config/         # DB connection, app config
│   │   ├── controllers/    # Route handlers
│   │   ├── middlewares/     # Auth, RBAC, error handler, validation
│   │   ├── models/         # Mongoose schemas (6 models)
│   │   ├── routes/         # Express routers
│   │   ├── services/       # Business logic
│   │   ├── utils/          # API response, error classes, async handler
│   │   ├── validators/     # Joi request schemas
│   │   ├── docs/           # Swagger config
│   │   └── app.js          # Express app
│   └── server.js           # Entry point
├── client/                 # React frontend
│   ├── src/
│   │   ├── api/            # Axios instance + interceptors
│   │   ├── features/       # Redux Toolkit slices
│   │   ├── layouts/        # App shell with sidebar
│   │   ├── pages/          # 6 page components
│   │   ├── routes/         # ProtectedRoute
│   │   ├── styles/         # Global CSS design system
│   │   ├── store.js        # Redux store
│   │   ├── App.jsx         # Route definitions
│   │   └── main.jsx        # Entry point
│   └── vite.config.js
└── docs/                   # Architecture & strategy docs
```

## Features

- **Authentication** – Register/Login with JWT access + refresh tokens (rotation-based)
- **Projects** – Create, invite members, RBAC (owner/admin/member)
- **Boards** – Multiple boards per project with ordering
- **Kanban** – Drag-and-drop task cards (Todo → In Progress → Done)
- **Tasks** – Title, description, status, priority, due date, assignee, activity history
- **Comments** – Add/edit/delete comments on tasks
- **Search & Filter** – Filter by status, priority, assignee, due date; text search
- **RBAC** – Per-project roles with hierarchy (owner > admin > member)

## API Documentation

Visit `http://localhost:5000/api-docs` for interactive Swagger documentation.

## Scripts

| Command | Directory | Description |
|---|---|---|
| `npm run dev` | server | Start backend with nodemon |
| `npm start` | server | Start backend (production) |
| `npm test` | server | Run backend tests |
| `npm run dev` | client | Start Vite dev server |
| `npm run build` | client | Production build |

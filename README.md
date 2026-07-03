# TaskFlow — Full-Stack Task Management App

A learning-oriented, full-stack task manager built with:

- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT authentication, Socket.io (real-time)
- **Frontend:** React (Vite), React Router, Axios, Socket.io-client
- **Auth:** Email/password with bcrypt-hashed passwords and JWT tokens
- **Real-time:** Task create/update/delete events pushed live to all of a user's open tabs/devices via Socket.io

This project is intentionally structured like a real production app (separate models, controllers,
routes, middleware) so you can see how the pieces of a full-stack app fit together end to end.

---

## 1. Project structure

```
task-manager-app/
├── backend/
│   ├── config/db.js            MongoDB connection
│   ├── models/                 Mongoose schemas (User, Task)
│   ├── middleware/              JWT auth guard + centralized error handler
│   ├── controllers/             Request handlers (business logic)
│   ├── routes/                  Express routers
│   ├── utils/generateToken.js   JWT signing helper
│   ├── server.js                App entry point + Socket.io setup
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/axios.js         Pre-configured Axios instance (attaches JWT)
    │   ├── context/              AuthContext + SocketContext (global state)
    │   ├── components/           Login, Register, Dashboard, TaskList, TaskItem, TaskForm, Navbar
    │   ├── App.jsx                Routes
    │   └── index.css              Responsive styling (mobile + desktop)
    └── .env.example
```

## 2. Prerequisites

- Node.js 18+ and npm
- A MongoDB database — either:
  - Local MongoDB (`mongod` running on `localhost:27017`), or
  - A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (recommended if you don't want to install MongoDB locally)

## 3. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
- `MONGO_URI` — your MongoDB connection string (skip this if using in-memory mode below)
- `JWT_SECRET` — any long random string (e.g. generate one with `openssl rand -hex 32`)

### No MongoDB installed? Use in-memory mode instead

If you don't want to install MongoDB, use Docker, or set up Atlas, set this in `.env`:

```
USE_MEMORY_DB=true
```

On startup, the backend will automatically download (first run only, ~70MB, needs internet once)
and launch a temporary MongoDB instance in memory — no separate install or service required.
`MONGO_URI` is ignored when this is set to `true`.

**Trade-off: all data is wiped every time you stop the server** (`Ctrl+C` or a crash). This is meant
for quick local development/testing only — switch to a real `MONGO_URI` (local, Docker, or Atlas)
once you want your tasks to persist between restarts.

Run the server:

```bash
npm run dev      # with nodemon, auto-restarts on changes
# or
npm start
```

The API will run at `http://localhost:5000`. Check `http://localhost:5000/api/health` to confirm it's up.

## 4. Frontend setup

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. Register a new account, then start creating tasks.

## 5. Trying out real-time updates

Log in with the same account in two browser tabs (or two devices). Create, edit, or delete a task
in one tab — it will instantly appear/update/disappear in the other tab via the Socket.io connection,
with no page refresh.

## 6. API reference

All `/api/tasks` routes require `Authorization: Bearer <token>`.

| Method | Route              | Description                          |
|--------|---------------------|---------------------------------------|
| POST   | `/api/auth/register` | Create a new account                 |
| POST   | `/api/auth/login`    | Log in, returns a JWT                |
| GET    | `/api/auth/me`       | Get the logged-in user's profile     |
| GET    | `/api/tasks`         | List tasks (supports `?status=` & `?search=`) |
| GET    | `/api/tasks/:id`     | Get a single task                    |
| POST   | `/api/tasks`         | Create a task                        |
| PUT    | `/api/tasks/:id`     | Update a task                        |
| DELETE | `/api/tasks/:id`     | Delete a task                        |

## 7. How the pieces fit together (for learning)

1. **Auth flow:** `Register`/`Login` call the backend, which hashes/verifies passwords with bcrypt
   and returns a signed JWT. The frontend stores that token in `localStorage` and `AuthContext`
   attaches it to every future API call via an Axios interceptor.
2. **Protected routes:** The backend's `protect` middleware verifies the JWT on every `/api/tasks`
   request and attaches `req.user`, so each user only ever sees their own tasks (`owner` field).
   On the frontend, `PrivateRoute` redirects to `/login` if there's no logged-in user.
3. **CRUD:** `Dashboard.jsx` calls the REST API (`GET/POST/PUT/DELETE /api/tasks`) and keeps local
   React state in sync with the server's responses.
4. **Real-time:** When a task is created/updated/deleted, the backend controller emits a Socket.io
   event to a private room (`user:<id>`) scoped to that user. `SocketContext` on the frontend opens
   an authenticated socket connection and `Dashboard.jsx` listens for those events to update the UI
   live, even from other open tabs/devices.
5. **Responsive design:** `index.css` uses CSS grid with `auto-fill`/`minmax` for the task cards and
   a mobile breakpoint (`max-width: 640px`) that stacks the toolbar/filters/task grid vertically.

## 8. Suggested next steps to extend this project

- Add task comments or attachments
- Add due-date reminders (email or push notifications)
- Add drag-and-drop between status columns (Kanban board view)
- Add pagination or infinite scroll for large task lists
- Deploy backend to Render/Railway and frontend to Vercel/Netlify, pointing `VITE_API_URL` at the
  deployed backend URL
- Add automated tests (Jest + Supertest for the API, React Testing Library for the frontend)

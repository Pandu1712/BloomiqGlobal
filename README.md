# BloomIQ Global — International Education Consultancy Platform

A full-stack international education consultancy platform serving students across India, built with React.js + Vite + Tailwind CSS (`frontend/`) and Node.js + Express.js + Hostinger MySQL/MariaDB (`backend/`).

## Monorepo Architecture

- `frontend/` — React.js + Vite + Tailwind CSS SPA (React Router, Axios, Zustand, TanStack Query, Lucide React, Framer Motion)
- `backend/` — Node.js + Express.js ES module REST API (`config/`, `controllers/`, `middlewares/`, `migrations/`, `models/`, `routes/`, `services/`, `utils/`, `validators/`)

## Local Development

### 1. Install dependencies
```bash
npm install
npm install --prefix frontend
npm install --prefix backend
```

### 2. Configure environment variables
```bash
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
```

### 3. Run both development servers concurrently
```bash
npm run dev
```
- Frontend runs on `http://localhost:5173` (proxies `/api` requests to `http://localhost:5000`)
- Backend runs on `http://localhost:5000`

## Testing, Formatting & Build

```bash
# Run backend & frontend tests
npm test

# Production frontend build
npm run build

# Format code with Prettier
npm run format
```

## Hostinger Deployment Notes

1. Provision a **Hostinger MySQL / MariaDB** database and note host, port, database name, user, and password.
2. Deploy `backend/` to Hostinger Node.js hosting with `npm install --omit=dev` and start command `npm start` (`node backend/src/server.js`).
3. Configure all environment variables from `backend/.env.example` (or root `.env.example`) in Hostinger's Node.js environment panel.
4. Build `frontend/` (`npm run build`) and serve `frontend/dist/` via Hostinger static hosting or reverse proxy, pointing `VITE_API_BASE_URL` to your backend API URL.

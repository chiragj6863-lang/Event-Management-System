# EventFlow - Premium Event Management & Ticketing System

EventFlow is a full-stack Event Management web application. Organizers can publish and manage events while attendees browse schedules, book tickets, complete payments, receive email QR passes, and check in using live QR code scanning.

## Quick Start (Local)

### 1. Backend (`/backend`)
1. Edit `backend/.env` and set your `MONGO_URI` (local MongoDB or MongoDB Atlas connection string).
2. Run:
   ```powershell
   npm install
   npm run dev
   ```
   Server runs on `http://localhost:5000`.

### 2. Frontend (`/frontend`)
1. Run:
   ```powershell
   npm install
   npm run dev
   ```
   Frontend runs on `http://localhost:5173`.

---

## Production Deployment Guide (Render + Vercel)

### Step 1: Push to GitHub
Initialize git in the project root (`Event Management System`) and push to a GitHub repository (`.gitignore` excludes `node_modules/` and `.env`).

### Step 2: Configure MongoDB Atlas
1. In **MongoDB Atlas → Network Access**, allow access from anywhere (`0.0.0.0/0`) so cloud hosts can connect.
2. Copy your connection string (`mongodb+srv://...`).

### Step 3: Deploy Backend on Render
1. Create a new **Web Service** on [Render](https://render.com) connected to your GitHub repo (or use the included `render.yaml` Blueprint).
2. Set **Root Directory** to `backend`, **Build Command** to `npm install`, and **Start Command** to `npm start`.
3. Add Environment Variables:
   - `NODE_ENV=production`
   - `MONGO_URI=<your-atlas-uri>`
   - `JWT_SECRET=<strong-random-secret>`
   - `JWT_EXPIRE=30d`
   - `FRONTEND_URL=https://<your-vercel-app>.vercel.app` (update after deploying frontend)
4. Copy your deployed backend URL (e.g., `https://eventflow-backend.onrender.com`).

### Step 4: Deploy Frontend on Vercel
1. Import the same GitHub repo on [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend` (Framework Preset: **Vite**).
3. Add Environment Variable:
   - `VITE_API_URL=https://<your-render-backend>.onrender.com/api`
4. Deploy! (`frontend/vercel.json` handles React Router refreshes, and `frontend/.npmrc` handles peer dependencies automatically.)
5. Go back to Render and set `FRONTEND_URL` to your exact Vercel URL so CORS and password-reset emails point to your live site.

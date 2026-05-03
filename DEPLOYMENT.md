# Deployment Guide — Railway (Backend) + Vercel (Frontend)

## Overview

```
Frontend (Vercel)  ──HTTPS──>  Backend (Railway)  ──>  MongoDB Atlas
                                     |
                                Cloudinary (images)
```

---

## Step 1 — Deploy the Backend to Railway

### 1.1 Push your code to GitHub
Make sure the `backend/` folder is in a GitHub repo.

### 1.2 Create a new Railway project
1. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**
2. Select your repo. Set **Root Directory** to `backend`
3. Railway will auto-detect Node.js and run `npm install && node server.js`

### 1.3 Set Environment Variables in Railway
Go to your service → **Variables** tab and add ALL of these:

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | `5000` (Railway overrides this automatically) |
| `MONGO_URI` | Your MongoDB Atlas connection string |
| `FRONTEND_URL` | *(leave blank for now — set after Vercel deploy)* |
| `JWT_SECRET_KEY` | A long random string (e.g. 64 chars) |
| `JWT_EXPIRE` | `7d` |
| `COOKIE_EXPIRE` | `7` |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Your Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Your Cloudinary API secret |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `587` |
| `SMTP_SERVICE` | `gmail` |
| `SMTP_MAIL` | Your Gmail address |
| `SMTP_PASSWORD` | Your Gmail **App Password** (not your login password) |

### 1.4 Get your Railway URL
After deploy succeeds, go to **Settings → Domains** and copy the public URL.
It looks like: `https://your-app.up.railway.app`

**Test it:** Open `https://your-app.up.railway.app/health` — you should see `{"status":"ok"}`

---

## Step 2 — Deploy the Frontend to Vercel

### 2.1 Push frontend to GitHub
The `frontend/` folder should be in your repo.

### 2.2 Create a new Vercel project
1. Go to [vercel.com](https://vercel.com) → **New Project** → import your repo
2. Set **Root Directory** to `frontend`
3. Vercel will auto-detect Vite/React

### 2.3 Set Environment Variables in Vercel
Go to **Settings → Environment Variables** and add:

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://your-app.up.railway.app` ← your Railway URL (no trailing slash) |

### 2.4 Deploy
Click **Deploy**. After it completes, copy your Vercel URL:
`https://your-frontend.vercel.app`

---

## Step 3 — Link Frontend → Backend (CORS)

Go back to **Railway** → your service → **Variables** and set:

```
FRONTEND_URL = https://your-frontend.vercel.app
```

Then **redeploy** the Railway service (or it redeploys automatically).

---

## Step 4 — Verify Everything Works

1. Open your Vercel frontend URL in a browser
2. Try registering / logging in
3. If login works and you stay logged in, cookies are working correctly
4. Try creating an auction item (tests Cloudinary)

---

## Troubleshooting

### ❌ CORS errors in browser console
- Make sure `FRONTEND_URL` in Railway exactly matches your Vercel URL (no trailing slash, correct https://)
- Redeploy Railway after changing the variable

### ❌ Cookies not being sent / login doesn't persist
- The backend sets cookies with `sameSite: none` and `secure: true` in production — this is required for cross-domain cookies
- Make sure your Railway URL starts with `https://` (Railway provides this by default)
- Make sure `VITE_API_URL` has no trailing slash

### ❌ 500 errors / "Cannot connect to database"
- Check that your `MONGO_URI` is correct
- Make sure your MongoDB Atlas cluster has **Network Access** set to allow `0.0.0.0/0` (all IPs) — Railway IPs change dynamically

### ❌ Images not uploading
- Double-check all three Cloudinary env vars in Railway

### ❌ Emails not sending
- Make sure you're using a **Gmail App Password**, not your Gmail login password
- Enable 2FA on Gmail first, then generate an App Password at myaccount.google.com/apppasswords

---

## Local Development

```bash
# Backend
cd backend
cp config/config.env.example config/config.env
# Fill in config/config.env values
npm install
npm start

# Frontend (separate terminal)
cd frontend
cp .env.example .env
# .env: VITE_API_URL=http://localhost:5000
npm install
npm run dev
```

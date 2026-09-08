# 🚀 Deployment Guide - Fix 404 Errors

## ✅ Files Added for Production Deployment

I've added the following files to fix 404 errors in production:

1. **`frontend/public/_redirects`** - For Netlify
2. **`frontend/vercel.json`** - For Vercel
3. **`frontend/netlify.toml`** - For Netlify (alternative)
4. **`frontend/.htaccess`** - For Apache servers

## 🔧 Platform-Specific Setup

### For Vercel Deployment

1. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Fix 404 errors for production"
   git push
   ```

2. **Vercel will automatically:**
   - Detect `vercel.json`
   - Use the rewrite rules
   - Fix routing issues

3. **Environment Variables in Vercel:**
   - Go to your Vercel project settings
   - Add environment variable:
     - `VITE_API_URL` = Your backend API URL (e.g., `https://your-backend.vercel.app/api`)

### For Netlify Deployment

1. **Build Settings:**
   - Build command: `npm run build`
   - Publish directory: `dist`

2. **Environment Variables:**
   - `VITE_API_URL` = Your backend API URL

3. **The `_redirects` file will automatically handle routing**

### For Other Platforms (Apache, Nginx, etc.)

- Use the `.htaccess` file for Apache
- For Nginx, add this to your config:
  ```nginx
  location / {
    try_files $uri $uri/ /index.html;
  }
  ```

## 🔗 Important: Backend API URL

**Update your frontend environment variable:**

1. **Create/Update `frontend/.env.production`:**
   ```env
   VITE_API_URL=https://your-backend-url.com/api
   VITE_FRONTEND_URL=https://your-frontend-url.com
   ```

2. **Or set in your deployment platform:**
   - Vercel: Project Settings → Environment Variables
   - Netlify: Site Settings → Environment Variables

## 📝 Steps to Fix Your Deployment

### Step 1: Commit the New Files

```bash
git add frontend/public/_redirects
git add frontend/vercel.json
git add frontend/netlify.toml
git add frontend/.htaccess
git add frontend/vite.config.ts
git commit -m "Fix 404 errors - Add deployment configs"
git push
```

### Step 2: Update Environment Variables

In your deployment platform (Vercel/Netlify/etc.):

1. Go to Project Settings
2. Add Environment Variable:
   - **Name:** `VITE_API_URL`
   - **Value:** Your backend API URL (e.g., `https://your-backend.railway.app/api`)

### Step 3: Redeploy

- Vercel: Automatic on push, or manually trigger
- Netlify: Automatic on push, or "Trigger deploy"

## ✅ Verification

After deployment, test these URLs:

1. **Home:** `https://your-site.com/` → Should redirect to `/dashboard`
2. **Login:** `https://your-site.com/login` → Should show login page
3. **Register:** `https://your-site.com/register` → Should show register page
4. **Dashboard:** `https://your-site.com/dashboard` → Should show dashboard (if logged in)

All routes should work without 404 errors!

## 🐛 Common Issues

### Still Getting 404?

1. **Check if files are in the right place:**
   - `_redirects` should be in `frontend/public/` folder
   - `vercel.json` should be in `frontend/` folder

2. **Clear build cache:**
   - Delete `frontend/dist` folder
   - Redeploy

3. **Check build output:**
   - Make sure `index.html` is in the build output
   - Check that all routes redirect to `index.html`

## 📦 Backend Deployment

If your backend is also deployed, make sure:

1. **CORS is configured** to allow your frontend domain
2. **Environment variables** are set:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `FRONTEND_URL` (your frontend deployment URL)

## 🔄 Update Your Repository

After pushing these changes:

1. Your GitHub repository will have the fix files
2. Your deployment platform will automatically redeploy
3. The 404 errors should be fixed!

---

**The routing fix is now in your repository!** Just push and redeploy. 🎉



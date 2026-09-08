# 🚀 How to Open and Access the Application

## Quick Start - 3 Simple Steps

### Step 1: Start Backend Server

**Open PowerShell or Command Prompt in the `backend` folder:**

```powershell
cd C:\Users\H-P\Desktop\drive\backend
npm install
npm run dev
```

**Wait until you see:**
```
MongoDB connected
Server running on port 5000
```

✅ **Backend is ready at:** http://localhost:5000

---

### Step 2: Start Frontend Server

**Open a NEW PowerShell or Command Prompt in the `frontend` folder:**

```powershell
cd C:\Users\H-P\Desktop\drive\frontend
npm install
npm run dev
```

**Wait until you see:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

✅ **Frontend is ready at:** http://localhost:5173

---

### Step 3: Open in Browser

**Click this link or copy-paste in your browser:**
```
http://localhost:5173
```

---

## 🔗 Direct Links

Once both servers are running, use these links:

- **Main Application:** http://localhost:5173
- **Login Page:** http://localhost:5173/login
- **Register Page:** http://localhost:5173/register
- **Dashboard:** http://localhost:5173/dashboard
- **Backend API Health Check:** http://localhost:5000/api/health

---

## ⚡ Quick Method - Use Batch Files

**Easiest way - Double-click this file:**
```
start-all.bat
```

This will automatically:
1. Start backend server
2. Start frontend server
3. Open two windows (keep them open!)

Then open: **http://localhost:5173**

---

## ❌ Fixing 404 Error

If you see a 404 error:

1. **Make sure BOTH servers are running:**
   - Backend terminal shows: "Server running on port 5000"
   - Frontend terminal shows: "Local: http://localhost:5173/"

2. **Check the URL:**
   - Use: `http://localhost:5173` (not `http://localhost:5173/index.html`)

3. **Clear browser cache:**
   - Press `Ctrl + Shift + R` to hard refresh
   - Or open in Incognito/Private window

4. **Check browser console (F12):**
   - Look for any error messages
   - Check Network tab for failed requests

5. **Verify backend is working:**
   - Open: http://localhost:5000/api/health
   - Should show: `{"status":"ok","message":"Server is running"}`

---

## 🎯 First Time Setup

If you haven't installed dependencies yet:

```powershell
# Backend
cd C:\Users\H-P\Desktop\drive\backend
npm install

# Frontend  
cd C:\Users\H-P\Desktop\drive\frontend
npm install
```

---

## 📝 What You'll See

1. **First Visit:** Login/Register page
2. **After Login:** Dashboard with file management
3. **Features Available:**
   - Upload files
   - Create folders
   - Share files
   - View shared files
   - Trash management

---

## 🆘 Still Having Issues?

1. **Check if MongoDB is running** (required for backend)
2. **Make sure ports 5000 and 5173 are not used by other apps**
3. **Check terminal windows for error messages**
4. **Try restarting both servers**

---

## ✅ Success Indicators

You'll know it's working when:
- ✅ Backend shows: "MongoDB connected" and "Server running on port 5000"
- ✅ Frontend shows: "Local: http://localhost:5173/"
- ✅ Browser shows: Login/Register page (not 404)
- ✅ You can create an account and login

---

**The application link is:** http://localhost:5173



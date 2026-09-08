# 🚀 How to Start the Application

## Step-by-Step Instructions

### Step 1: Install Dependencies

**Open TWO terminal windows:**

**Terminal 1 - Backend:**
```bash
cd backend
npm install
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
```

### Step 2: Start MongoDB (If not already running)

**Option A: Local MongoDB**
- Make sure MongoDB is installed and running
- On Windows: MongoDB should start automatically as a service
- On Mac/Linux: Run `mongod` in a terminal

**Option B: MongoDB Atlas (Cloud - Recommended)**
- Go to https://www.mongodb.com/cloud/atlas
- Create a free cluster
- Get your connection string
- Update `MONGODB_URI` in `backend/.env`

### Step 3: Start Backend Server

**In Terminal 1 (backend folder):**
```bash
cd backend
npm run dev
```

You should see:
```
MongoDB connected
Server running on port 5000
```

✅ **Backend is running at:** http://localhost:5000

### Step 4: Start Frontend Server

**In Terminal 2 (frontend folder):**
```bash
cd frontend
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

✅ **Frontend is running at:** http://localhost:5173

### Step 5: Open the Application

**Open your browser and go to:**
```
http://localhost:5173
```

## 🔗 Application Links

- **Frontend (Main App):** http://localhost:5173
- **Backend API:** http://localhost:5000/api
- **Health Check:** http://localhost:5000/api/health

## ❌ Troubleshooting

### "Connection Failed" Error

1. **Check if backend is running:**
   - Open http://localhost:5000/api/health
   - Should show: `{"status":"ok","message":"Server is running"}`

2. **Check MongoDB connection:**
   - Make sure MongoDB is running
   - Check `backend/.env` has correct `MONGODB_URI`

3. **Check ports:**
   - Backend: Port 5000
   - Frontend: Port 5173
   - Make sure these ports are not used by other applications

4. **Check .env files:**
   - `backend/.env` should exist
   - `frontend/.env` should exist
   - Both are created automatically

### MongoDB Connection Error

If you see "MongoDB connection error":
- **Local MongoDB:** Start MongoDB service
- **MongoDB Atlas:** Check your connection string in `.env`
- **Firewall:** Make sure port 27017 is not blocked

### Port Already in Use

If port 5000 or 5173 is busy:
- Change `PORT=5000` in `backend/.env` to another port (e.g., 5001)
- Update `VITE_API_URL` in `frontend/.env` to match

## 📝 Quick Test

1. Go to http://localhost:5173
2. Click "Sign up" to create an account
3. Login with your credentials
4. Upload a file or create a folder
5. Try sharing a file

## 🆘 Still Having Issues?

1. Make sure both terminals show the servers are running
2. Check browser console (F12) for errors
3. Check terminal output for error messages
4. Verify MongoDB is accessible




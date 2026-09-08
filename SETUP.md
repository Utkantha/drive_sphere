# 🔧 Setup Instructions - Fix Connection Failed

## Quick Fix - Follow These Steps:

### 1️⃣ Create Environment Files

**Create `backend/.env` file** with this content:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/drive
JWT_SECRET=your-super-secret-jwt-key-change-this-12345
JWT_EXPIRE=7d
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=104857600
FRONTEND_URL=http://localhost:5173
```

**Create `frontend/.env` file** with this content:
```env
VITE_API_URL=http://localhost:5000/api
VITE_FRONTEND_URL=http://localhost:5173
```

### 2️⃣ Install Dependencies

**Open PowerShell or Command Prompt:**

```powershell
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies  
cd ../frontend
npm install
```

### 3️⃣ Start MongoDB

**Option 1: If MongoDB is installed locally:**
- MongoDB should start automatically on Windows
- Or start it manually from Services

**Option 2: Use MongoDB Atlas (Free Cloud):**
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for free
3. Create a cluster
4. Get connection string
5. Update `MONGODB_URI` in `backend/.env`

### 4️⃣ Start the Servers

**EASIEST WAY - Use the batch file:**
```powershell
# Double-click or run:
start-all.bat
```

**OR Manual Way - Open TWO terminals:**

**Terminal 1 (Backend):**
```powershell
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```powershell
cd frontend
npm run dev
```

### 5️⃣ Open the Application

**Open your browser and go to:**
```
http://localhost:5173
```

## ✅ Verify It's Working

1. **Check Backend:** Open http://localhost:5000/api/health
   - Should show: `{"status":"ok","message":"Server is running"}`

2. **Check Frontend:** Open http://localhost:5173
   - Should show the login page

## 🔗 Application URLs

- **Main App:** http://localhost:5173
- **Backend API:** http://localhost:5000/api
- **Health Check:** http://localhost:5000/api/health

## ❌ Still Getting "Connection Failed"?

### Check These:

1. **Are both servers running?**
   - Backend terminal should show: "Server running on port 5000"
   - Frontend terminal should show: "Local: http://localhost:5173"

2. **Is MongoDB running?**
   - Check if you see "MongoDB connected" in backend terminal
   - If not, start MongoDB or use MongoDB Atlas

3. **Check browser console (F12):**
   - Look for error messages
   - Check Network tab for failed requests

4. **Try these commands:**
   ```powershell
   # Test backend
   curl http://localhost:5000/api/health
   
   # Or open in browser:
   # http://localhost:5000/api/health
   ```

## 🆘 Need Help?

1. Make sure Node.js is installed: `node --version`
2. Make sure npm is installed: `npm --version`
3. Check if ports 5000 and 5173 are free
4. Make sure MongoDB is accessible




# Quick Start Guide

## Prerequisites
- Node.js (v16+)
- MongoDB (running locally or connection string)

## Setup Steps

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

**Important Environment Variables:**
- `MONGODB_URI` - Your MongoDB connection string
- `JWT_SECRET` - A random secret string for JWT tokens
- `EMAIL_*` - Optional, for email notifications when sharing files

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with your API URL (default should work)
npm run dev
```

### 3. Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api

### 4. First Steps

1. Register a new account at http://localhost:5173/register
2. Login with your credentials
3. Upload a file or create a folder
4. Click the share icon to share files with others

## Testing Sharing

1. Create two user accounts
2. Share a file from User 1 to User 2's email
3. User 2 will see the file in "Shared with Me"
4. Create a public link from User 1
5. Access the public link in an incognito window

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod` (or start MongoDB service on Windows)
- Check your `MONGODB_URI` in `.env`

### Port Already in Use
- Change `PORT` in backend `.env`
- Update `VITE_API_URL` in frontend `.env` accordingly

### File Upload Fails
- Check `UPLOAD_DIR` exists and is writable
- Verify `MAX_FILE_SIZE` is sufficient

### Email Not Sending
- Email is optional for sharing
- Configure SMTP settings in backend `.env` if you want email notifications
- Sharing will still work without email configuration




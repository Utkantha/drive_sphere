# Cloud Drive - Full Stack File Management System

A comprehensive cloud file management system inspired by Google Drive, built with React, TypeScript, Node.js, Express, and MongoDB.

## Features

### 🔐 User Authentication
- JWT-based authentication
- Secure password hashing with bcrypt
- User registration and login

### 📁 File & Folder Management
- Upload files with drag & drop support
- Create and organize folders
- Rename files and folders
- Soft delete with trash recovery
- Navigate through folder hierarchy
- Download files

### 🔗 Advanced Sharing System
- **Share with users by email**: Share files/folders with registered users
- **Public links**: Generate shareable links with optional:
  - Password protection
  - Expiration dates
- **Granular permissions**: Control access with:
  - Read
  - Write
  - Delete
  - Share
- **Manage shares**: View, update permissions, and revoke access

### 📊 Audit Logging
- Track all file operations
- Monitor sharing activities
- View activity history

### 🗑️ Soft Deletes
- Files and folders are soft-deleted
- Restore from trash
- Permanent delete option

## Tech Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router** - Routing
- **Axios** - HTTP client
- **React Icons** - Icon library
- **date-fns** - Date formatting

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File uploads
- **Nodemailer** - Email notifications
- **UUID** - Token generation

## Project Structure

```
drive/
├── backend/
│   ├── middleware/
│   │   ├── auth.js          # JWT authentication middleware
│   │   └── audit.js          # Audit logging middleware
│   ├── models/
│   │   ├── User.js           # User model
│   │   ├── File.js           # File/Folder model
│   │   ├── Share.js          # Share model
│   │   └── AuditLog.js       # Audit log model
│   ├── routes/
│   │   ├── auth.js           # Authentication routes
│   │   ├── files.js          # File management routes
│   │   ├── shares.js         # Sharing routes
│   │   └── audit.js          # Audit log routes
│   ├── utils/
│   │   ├── generateToken.js  # JWT token generation
│   │   └── sendEmail.js      # Email utility
│   ├── server.js             # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/           # Page components
│   │   ├── context/         # React context
│   │   ├── services/        # API services
│   │   ├── types/           # TypeScript types
│   │   └── App.tsx          # Main app component
│   └── package.json
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/drive
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=104857600
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password
FRONTEND_URL=http://localhost:5173
```

5. Start MongoDB (if running locally):
```bash
# On macOS/Linux
mongod

# On Windows, start MongoDB service
```

6. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
VITE_API_URL=http://localhost:5000/api
VITE_FRONTEND_URL=http://localhost:5173
```

5. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Files
- `GET /api/files` - Get files/folders
- `GET /api/files/:id` - Get file by ID
- `POST /api/files/upload` - Upload file
- `POST /api/files/folder` - Create folder
- `PUT /api/files/:id` - Update file/folder (rename)
- `DELETE /api/files/:id` - Delete file/folder
- `POST /api/files/:id/restore` - Restore from trash
- `GET /api/files/trash/all` - Get deleted items
- `GET /api/files/:id/download` - Download file

### Shares
- `POST /api/shares/user` - Share with user by email
- `POST /api/shares/public` - Create public link
- `GET /api/shares/shared-with-me` - Get files shared with me
- `GET /api/shares/my-shares` - Get my shares
- `GET /api/shares/access/:token` - Access shared file
- `GET /api/shares/access/:token/download` - Download shared file
- `PUT /api/shares/:id` - Update share permissions
- `DELETE /api/shares/:id` - Revoke share

### Audit
- `GET /api/audit` - Get audit logs
- `GET /api/audit/resource/:resourceId` - Get logs for resource

## Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Upload Files**: Click "Upload File" or drag & drop files
3. **Create Folders**: Click "New Folder" to organize your files
4. **Share Files**: Click the share icon on any file/folder
   - Share with specific users by email
   - Create public links with optional password and expiration
   - Set granular permissions
5. **Manage Shares**: View and revoke active shares
6. **Trash**: Access deleted items and restore or permanently delete them

## Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Protected API routes
- File upload validation
- Share link password protection
- Expiring share links
- Audit logging for security monitoring

## Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
npm run dev  # Vite dev server with HMR
```

### Building for Production

**Frontend:**
```bash
cd frontend
npm run build
```

**Backend:**
```bash
cd backend
npm start
```

## Environment Variables

### Backend (.env)
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `JWT_EXPIRE` - JWT expiration time
- `UPLOAD_DIR` - Directory for file uploads
- `MAX_FILE_SIZE` - Maximum file size in bytes
- `EMAIL_HOST` - SMTP server host
- `EMAIL_PORT` - SMTP server port
- `EMAIL_USER` - Email username
- `EMAIL_PASS` - Email password
- `FRONTEND_URL` - Frontend URL for share links

### Frontend (.env)
- `VITE_API_URL` - Backend API URL
- `VITE_FRONTEND_URL` - Frontend URL for share links

## License

ISC

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.




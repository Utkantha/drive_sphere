import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import File from '../models/File.js';
import { protect } from '../middleware/auth.js';
import { createAuditLog } from '../middleware/audit.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_DIR || './uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 100 * 1024 * 1024, // 100MB default
  },
});

// Get all files and folders for current user
router.get('/', protect, async (req, res) => {
  try {
    const { parentId } = req.query;
    const query = {
      ownerId: req.user._id,
      isDeleted: false,
      parentId: parentId || null,
    };

    const files = await File.find(query).sort({ type: 1, name: 1 });

    res.json({
      success: true,
      files,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get file by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      ownerId: req.user._id,
      isDeleted: false,
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found',
      });
    }

    res.json({
      success: true,
      file,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Upload file
router.post('/upload', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    const { parentId, name } = req.body;

    const file = await File.create({
      name: name || req.file.originalname,
      type: 'file',
      mimeType: req.file.mimetype,
      size: req.file.size,
      path: req.file.filename,
      parentId: parentId || null,
      ownerId: req.user._id,
    });

    await createAuditLog(req, 'file_upload', 'file', file._id, {
      fileName: file.name,
      fileSize: file.size,
    });

    res.status(201).json({
      success: true,
      file,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Create folder
router.post('/folder', protect, async (req, res) => {
  try {
    const { name, parentId } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Folder name is required',
      });
    }

    // Check if folder with same name exists in same parent
    const existingFolder = await File.findOne({
      name,
      type: 'folder',
      parentId: parentId || null,
      ownerId: req.user._id,
      isDeleted: false,
    });

    if (existingFolder) {
      return res.status(400).json({
        success: false,
        message: 'Folder with this name already exists',
      });
    }

    const folder = await File.create({
      name,
      type: 'folder',
      parentId: parentId || null,
      ownerId: req.user._id,
    });

    await createAuditLog(req, 'folder_create', 'folder', folder._id, {
      folderName: folder.name,
    });

    res.status(201).json({
      success: true,
      file: folder,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Update file/folder (rename)
router.put('/:id', protect, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Name is required',
      });
    }

    const file = await File.findOne({
      _id: req.params.id,
      ownerId: req.user._id,
      isDeleted: false,
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found',
      });
    }

    file.name = name;
    file.updatedAt = new Date();
    await file.save();

    await createAuditLog(req, file.type === 'folder' ? 'folder_rename' : 'file_rename', file.type, file._id, {
      oldName: file.name,
      newName: name,
    });

    res.json({
      success: true,
      file,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Delete file/folder (soft delete)
router.delete('/:id', protect, async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      ownerId: req.user._id,
      isDeleted: false,
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found',
      });
    }

    // Soft delete
    file.isDeleted = true;
    file.deletedAt = new Date();
    await file.save();

    // Soft delete all children if it's a folder
    if (file.type === 'folder') {
      await File.updateMany(
        { parentId: file._id, isDeleted: false },
        { isDeleted: true, deletedAt: new Date() }
      );
    }

    await createAuditLog(req, file.type === 'folder' ? 'folder_delete' : 'file_delete', file.type, file._id, {
      fileName: file.name,
    });

    res.json({
      success: true,
      message: 'File deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Restore file/folder
router.post('/:id/restore', protect, async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      ownerId: req.user._id,
      isDeleted: true,
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found',
      });
    }

    file.isDeleted = false;
    file.deletedAt = null;
    await file.save();

    await createAuditLog(req, file.type === 'folder' ? 'folder_restore' : 'file_restore', file.type, file._id, {
      fileName: file.name,
    });

    res.json({
      success: true,
      file,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get deleted files
router.get('/trash/all', protect, async (req, res) => {
  try {
    const files = await File.find({
      ownerId: req.user._id,
      isDeleted: true,
    }).sort({ deletedAt: -1 });

    res.json({
      success: true,
      files,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Download file
router.get('/:id/download', protect, async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      ownerId: req.user._id,
      type: 'file',
      isDeleted: false,
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found',
      });
    }

    const uploadDir = process.env.UPLOAD_DIR || './uploads';
    const filePath = path.join(uploadDir, file.path);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found on server',
      });
    }

    await createAuditLog(req, 'file_download', 'file', file._id, {
      fileName: file.name,
    });

    res.download(filePath, file.name);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;


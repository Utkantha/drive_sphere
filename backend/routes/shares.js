import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import File from '../models/File.js';
import Share from '../models/Share.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { optionalAuth } from '../middleware/optionalAuth.js';
import { createAuditLog } from '../middleware/audit.js';
import { sendShareEmail } from '../utils/sendEmail.js';

const router = express.Router();

// Share file/folder with user by email
router.post('/user', protect, async (req, res) => {
  try {
    const { fileId, email, permissions } = req.body;

    if (!fileId || !email) {
      return res.status(400).json({
        success: false,
        message: 'File ID and email are required',
      });
    }

    const file = await File.findOne({
      _id: fileId,
      ownerId: req.user._id,
      isDeleted: false,
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found',
      });
    }

    // Find or create user by email
    let sharedWithUser = await User.findOne({ email: email.toLowerCase() });

    if (!sharedWithUser) {
      return res.status(404).json({
        success: false,
        message: 'User with this email not found',
      });
    }

    // Check if share already exists
    const existingShare = await Share.findOne({
      fileId,
      sharedWith: sharedWithUser._id,
      type: 'user',
      isActive: true,
    });

    if (existingShare) {
      // Update permissions
      existingShare.permissions = {
        read: permissions?.read ?? true,
        write: permissions?.write ?? false,
        delete: permissions?.delete ?? false,
        share: permissions?.share ?? false,
      };
      await existingShare.save();

      await createAuditLog(req, 'permission_update', 'share', existingShare._id, {
        fileId,
        email,
        permissions,
      });

      return res.json({
        success: true,
        share: existingShare,
      });
    }

    const share = await Share.create({
      fileId,
      sharedBy: req.user._id,
      sharedWith: sharedWithUser._id,
      email: email.toLowerCase(),
      token: uuidv4(),
      type: 'user',
      permissions: {
        read: permissions?.read ?? true,
        write: permissions?.write ?? false,
        delete: permissions?.delete ?? false,
        share: permissions?.share ?? false,
      },
    });

    // Send email notification
    const shareLink = `${process.env.FRONTEND_URL}/shared/${share.token}`;
    await sendShareEmail(email, req.user.name, file.name, shareLink);

    await createAuditLog(req, 'share_create', 'share', share._id, {
      fileId,
      email,
      type: 'user',
    });

    res.status(201).json({
      success: true,
      share,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Create public link
router.post('/public', protect, async (req, res) => {
  try {
    const { fileId, password, expiresIn } = req.body;

    if (!fileId) {
      return res.status(400).json({
        success: false,
        message: 'File ID is required',
      });
    }

    const file = await File.findOne({
      _id: fileId,
      ownerId: req.user._id,
      isDeleted: false,
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found',
      });
    }

    let hashedPassword = null;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    let expiresAt = null;
    if (expiresIn) {
      expiresAt = new Date(Date.now() + expiresIn * 1000);
    }

    const share = await Share.create({
      fileId,
      sharedBy: req.user._id,
      token: uuidv4(),
      type: 'public',
      password: hashedPassword,
      expiresAt,
      permissions: {
        read: true,
        write: false,
        delete: false,
        share: false,
      },
    });

    await createAuditLog(req, 'share_create', 'share', share._id, {
      fileId,
      type: 'public',
      hasPassword: !!password,
      expiresAt,
    });

    res.status(201).json({
      success: true,
      share: {
        ...share.toObject(),
        token: share.token,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get shared files for current user
router.get('/shared-with-me', protect, async (req, res) => {
  try {
    const shares = await Share.find({
      sharedWith: req.user._id,
      isActive: true,
    }).populate('fileId', 'name type size mimeType createdAt').populate('sharedBy', 'name email');

    res.json({
      success: true,
      shares,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get shares created by current user
router.get('/my-shares', protect, async (req, res) => {
  try {
    const shares = await Share.find({
      sharedBy: req.user._id,
      isActive: true,
    })
      .populate('fileId', 'name type size mimeType createdAt')
      .populate('sharedWith', 'name email');

    res.json({
      success: true,
      shares,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Access shared file via token (public access allowed)
router.get('/access/:token', optionalAuth, async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.query;

    const share = await Share.findOne({
      token,
      isActive: true,
    }).populate('fileId').populate('sharedBy', 'name email');

    if (!share) {
      return res.status(404).json({
        success: false,
        message: 'Share not found or has been revoked',
      });
    }

    // Check expiration
    if (share.expiresAt && new Date() > share.expiresAt) {
      return res.status(410).json({
        success: false,
        message: 'This share link has expired',
      });
    }

    // Check password for public links
    if (share.type === 'public' && share.password) {
      if (!password) {
        return res.status(401).json({
          success: false,
          message: 'Password required',
          requiresPassword: true,
        });
      }

      const isPasswordValid = await bcrypt.compare(password, share.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid password',
        });
      }
    }

    // Check if user has access (for user shares)
    if (share.type === 'user') {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required for user shares',
        });
      }
      if (share.sharedWith.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You do not have access to this file',
        });
      }
    }

    // Check if file is deleted
    if (share.fileId.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'File has been deleted',
      });
    }

    // Create audit log if user is authenticated
    if (req.user) {
      await createAuditLog(req, 'share_access', 'share', share._id, {
        fileId: share.fileId._id,
        token,
      });
    }

    res.json({
      success: true,
      file: share.fileId,
      share: {
        permissions: share.permissions,
        sharedBy: share.sharedBy,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Update share permissions
router.put('/:id', protect, async (req, res) => {
  try {
    const { permissions } = req.body;

    const share = await Share.findOne({
      _id: req.params.id,
      sharedBy: req.user._id,
      isActive: true,
    });

    if (!share) {
      return res.status(404).json({
        success: false,
        message: 'Share not found',
      });
    }

    if (permissions) {
      share.permissions = {
        read: permissions.read ?? share.permissions.read,
        write: permissions.write ?? share.permissions.write,
        delete: permissions.delete ?? share.permissions.delete,
        share: permissions.share ?? share.permissions.share,
      };
      await share.save();
    }

    await createAuditLog(req, 'permission_update', 'share', share._id, {
      permissions,
    });

    res.json({
      success: true,
      share,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Download shared file via token (public access allowed)
router.get('/access/:token/download', optionalAuth, async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.query;
    const path = require('path');
    const fs = require('fs');

    const share = await Share.findOne({
      token,
      isActive: true,
    }).populate('fileId');

    if (!share) {
      return res.status(404).json({
        success: false,
        message: 'Share not found or has been revoked',
      });
    }

    // Check expiration
    if (share.expiresAt && new Date() > share.expiresAt) {
      return res.status(410).json({
        success: false,
        message: 'This share link has expired',
      });
    }

    // Check password for public links
    if (share.type === 'public' && share.password) {
      if (!password) {
        return res.status(401).json({
          success: false,
          message: 'Password required',
          requiresPassword: true,
        });
      }

      const isPasswordValid = await bcrypt.compare(password, share.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid password',
        });
      }
    }

    // Check if user has access (for user shares)
    if (share.type === 'user') {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required for user shares',
        });
      }
      if (share.sharedWith.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You do not have access to this file',
        });
      }
    }

    // Check if file is deleted
    if (share.fileId.isDeleted || share.fileId.type !== 'file') {
      return res.status(404).json({
        success: false,
        message: 'File has been deleted or is not a file',
      });
    }

    const uploadDir = process.env.UPLOAD_DIR || './uploads';
    const filePath = path.join(uploadDir, share.fileId.path);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found on server',
      });
    }

    // Create audit log if user is authenticated
    if (req.user) {
      await createAuditLog(req, 'file_download', 'file', share.fileId._id, {
        fileName: share.fileId.name,
        token,
      });
    }

    res.download(filePath, share.fileId.name);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Revoke share
router.delete('/:id', protect, async (req, res) => {
  try {
    const share = await Share.findOne({
      _id: req.params.id,
      sharedBy: req.user._id,
      isActive: true,
    });

    if (!share) {
      return res.status(404).json({
        success: false,
        message: 'Share not found',
      });
    }

    share.isActive = false;
    await share.save();

    await createAuditLog(req, 'share_revoke', 'share', share._id, {
      fileId: share.fileId,
    });

    res.json({
      success: true,
      message: 'Share revoked successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;


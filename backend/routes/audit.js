import express from 'express';
import AuditLog from '../models/AuditLog.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get audit logs for current user
router.get('/', protect, async (req, res) => {
  try {
    const { page = 1, limit = 50, action, resourceType } = req.query;

    const query = {
      userId: req.user._id,
    };

    if (action) {
      query.action = action;
    }

    if (resourceType) {
      query.resourceType = resourceType;
    }

    const logs = await AuditLog.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('resourceId', 'name type');

    const total = await AuditLog.countDocuments(query);

    res.json({
      success: true,
      logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get audit logs for specific resource
router.get('/resource/:resourceId', protect, async (req, res) => {
  try {
    const logs = await AuditLog.find({
      resourceId: req.params.resourceId,
      userId: req.user._id,
    })
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      logs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;


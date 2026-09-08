import AuditLog from '../models/AuditLog.js';

export const createAuditLog = async (req, action, resourceType, resourceId, details = {}) => {
  try {
    // Only create audit log if user is authenticated
    if (!req.user || !req.user._id) {
      return;
    }

    await AuditLog.create({
      userId: req.user._id,
      action,
      resourceType,
      resourceId,
      details,
      ipAddress: req.ip || req.connection?.remoteAddress || '',
      userAgent: req.get('user-agent') || '',
    });
  } catch (error) {
    console.error('Error creating audit log:', error);
  }
};


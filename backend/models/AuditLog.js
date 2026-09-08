import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  action: {
    type: String,
    required: true,
    enum: [
      'file_upload',
      'file_download',
      'file_delete',
      'file_restore',
      'file_rename',
      'folder_create',
      'folder_delete',
      'folder_rename',
      'share_create',
      'share_revoke',
      'share_access',
      'permission_update',
    ],
  },
  resourceType: {
    type: String,
    enum: ['file', 'folder', 'share'],
    required: true,
  },
  resourceId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  ipAddress: {
    type: String,
    default: '',
  },
  userAgent: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ resourceId: 1, createdAt: -1 });

export default mongoose.model('AuditLog', auditLogSchema);


import mongoose from 'mongoose';

const shareSchema = new mongoose.Schema({
  fileId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File',
    required: true,
  },
  sharedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  sharedWith: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null, // null for public links
  },
  email: {
    type: String,
    default: null, // for email-based sharing
  },
  token: {
    type: String,
    unique: true,
    required: true,
  },
  type: {
    type: String,
    enum: ['user', 'public'],
    required: true,
  },
  permissions: {
    read: {
      type: Boolean,
      default: true,
    },
    write: {
      type: Boolean,
      default: false,
    },
    delete: {
      type: Boolean,
      default: false,
    },
    share: {
      type: Boolean,
      default: false,
    },
  },
  password: {
    type: String,
    default: null,
  },
  expiresAt: {
    type: Date,
    default: null,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

shareSchema.index({ fileId: 1, isActive: 1 });
shareSchema.index({ token: 1 });
shareSchema.index({ sharedWith: 1, isActive: 1 });

export default mongoose.model('Share', shareSchema);


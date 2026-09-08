import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['file', 'folder'],
  },
  mimeType: {
    type: String,
    default: '',
  },
  size: {
    type: Number,
    default: 0,
  },
  path: {
    type: String,
    default: '',
  },
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File',
    default: null,
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  deletedAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for efficient queries
fileSchema.index({ ownerId: 1, parentId: 1, isDeleted: 1 });
fileSchema.index({ ownerId: 1, isDeleted: 1 });

export default mongoose.model('File', fileSchema);


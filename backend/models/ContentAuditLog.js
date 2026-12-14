import mongoose from 'mongoose';

const contentAuditLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    module: {
      type: String,
      enum: ['question', 'assessment', 'resource', 'roadmap', 'interview'],
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: [
        'created',
        'updated',
        'approved',
        'rejected',
        'archived',
        'restored',
        'published',
        'duplicated',
        'verified',
        'deleted',
      ],
      required: true,
      index: true,
    },
    targetId: { type: mongoose.Schema.Types.ObjectId, default: null },
    targetTitle: { type: String, trim: true, default: '' },
    reason: { type: String, trim: true, default: '' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

contentAuditLogSchema.index({ createdAt: -1 });
contentAuditLogSchema.index({ module: 1, createdAt: -1 });

export default mongoose.model('ContentAuditLog', contentAuditLogSchema);

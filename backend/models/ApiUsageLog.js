import mongoose from 'mongoose';

const apiUsageLogSchema = new mongoose.Schema(
  {
    provider: { type: String, required: true, trim: true, index: true },
    operation: { type: String, required: true, trim: true },
    query: { type: String, trim: true, default: '' },
    success: { type: Boolean, default: true, index: true },
    statusCode: { type: Number, default: 200 },
    errorMessage: { type: String, trim: true, default: '' },
    requestCount: { type: Number, default: 1 },
    cachedHit: { type: Boolean, default: false },
    domainId: { type: mongoose.Schema.Types.ObjectId, ref: 'Domain', default: null },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', default: null },
    chapterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter', default: null },
  },
  { timestamps: true }
);

apiUsageLogSchema.index({ provider: 1, createdAt: -1 });
apiUsageLogSchema.index({ chapterId: 1, operation: 1 });

export default mongoose.model('ApiUsageLog', apiUsageLogSchema);

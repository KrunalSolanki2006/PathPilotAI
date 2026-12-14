import mongoose from 'mongoose';

const resourceSearchCacheSchema = new mongoose.Schema(
  {
    cacheKey: { type: String, required: true, unique: true, index: true },
    provider: { type: String, required: true, trim: true },
    operation: { type: String, required: true, trim: true },
    query: { type: String, trim: true, default: '' },
    chapterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter', default: null },
    results: { type: mongoose.Schema.Types.Mixed, default: [] },
    hitCount: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.model('ResourceSearchCache', resourceSearchCacheSchema);

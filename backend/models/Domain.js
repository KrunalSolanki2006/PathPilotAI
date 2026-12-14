import mongoose from 'mongoose';

const domainSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, trim: true, unique: true, lowercase: true },
    description: { type: String, trim: true, default: '' },
    icon: { type: String, trim: true, default: 'Code2' },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

domainSchema.index({ order: 1, isPublished: 1 });

export default mongoose.model('Domain', domainSchema);

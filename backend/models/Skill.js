import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, trim: true, unique: true, lowercase: true },
    domainId: { type: mongoose.Schema.Types.ObjectId, ref: 'Domain', index: true },
    category: {
      type: String,
      enum: ['language', 'framework', 'core-cs', 'tool', 'cloud', 'soft-skill', 'other'],
      default: 'other',
    },
    description: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Skill', skillSchema);

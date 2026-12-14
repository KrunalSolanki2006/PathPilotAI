import mongoose from 'mongoose';

const topicSchema = new mongoose.Schema(
  {
    chapterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter', required: true, index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    description: { type: String, default: '' },
    lessonContent: { type: String, default: '' },
    codeExample: { type: String, default: '' },
    diagram: { type: mongoose.Schema.Types.Mixed, default: null },
    learningObjectives: [{ type: String, trim: true }],
    importantConcepts: [{ type: String, trim: true }],
    prerequisites: [{ type: String, trim: true }],
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    relatedSkillIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Skill' }],
    estimatedMinutes: { type: Number, default: 20 },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

topicSchema.index({ chapterId: 1, slug: 1 }, { unique: true });
topicSchema.index({ title: 'text', description: 'text' });

export default mongoose.model('Topic', topicSchema);

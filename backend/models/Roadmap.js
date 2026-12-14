import mongoose from 'mongoose';

const practiceAssignmentSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    objective: { type: String, trim: true, default: '' },
    requiredTechnologies: [{ type: String, trim: true }],
    expectedDeliverable: { type: String, trim: true, default: '' },
    evaluationCriteria: [{ type: String, trim: true }],
    submissionUrl: { type: String, trim: true, default: '' },
    submittedAt: { type: Date, default: null },
  },
  { _id: false }
);

const roadmapResourceSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    url: { type: String, trim: true, required: true },
    provider: { type: String, trim: true, default: 'Official Docs' },
    resourceType: { type: String, trim: true, default: 'documentation' },
  },
  { _id: false }
);

const roadmapTaskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    learningObjective: { type: String, default: '' },
    relatedSkill: { type: String, trim: true, default: '' },
    relatedTopicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', default: null },
    relatedTopicTitle: { type: String, trim: true, default: '' },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    priority: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'medium',
    },
    estimatedDuration: { type: String, trim: true, default: '3 hours' },
    learningResources: [roadmapResourceSchema],
    practiceAssignment: { type: practiceAssignmentSchema, default: null },
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed', 'needs_revision'],
      default: 'not_started',
    },
    order: { type: Number, default: 0 },
    completedAt: { type: Date, default: null },
  },
  { _id: true }
);

const roadmapSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    careerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Career', required: true, index: true },
    careerTitle: { type: String, trim: true, default: '' },
    title: { type: String, required: true, trim: true },
    version: { type: Number, default: 1 },
    status: { type: String, enum: ['active', 'completed', 'archived'], default: 'active' },
    adaptationSummary: { type: String, default: '' },
    tasks: [roadmapTaskSchema],
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

roadmapSchema.index({ userId: 1, status: 1, version: -1 });

export default mongoose.model('Roadmap', roadmapSchema);

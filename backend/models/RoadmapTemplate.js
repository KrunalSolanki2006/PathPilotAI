import mongoose from 'mongoose';

const templateStageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    relatedSkill: { type: String, trim: true, default: '' },
    topicIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Topic' }],
    resourceIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'LearningResource' }],
    estimatedDuration: { type: String, trim: true, default: '3 hours' },
    priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
    projectRequirement: { type: String, trim: true, default: '' },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const roadmapTemplateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    careerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Career', default: null, index: true },
    careerTitle: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
    requiredDomains: [{ type: String, trim: true }],
    requiredSkills: [{ type: String, trim: true }],
    prerequisites: [{ type: String, trim: true }],
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate',
    },
    estimatedHours: { type: Number, min: 1, max: 1000, default: 40 },
    stages: [templateStageSchema],
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'published',
      index: true,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('RoadmapTemplate', roadmapTemplateSchema);

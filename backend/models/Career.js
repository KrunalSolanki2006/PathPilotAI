import mongoose from 'mongoose';

const careerSkillReqSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    minProficiency: { type: Number, min: 1, max: 5, default: 3 },
    importance: {
      type: String,
      enum: ['must-have', 'good-to-have'],
      default: 'must-have',
    },
    weight: { type: Number, min: 1, max: 10, default: 7 },
    prerequisites: [{ type: String, trim: true }],
  },
  { _id: false }
);

const careerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, trim: true, unique: true, lowercase: true },
    domainId: { type: mongoose.Schema.Types.ObjectId, ref: 'Domain', index: true },
    domainCategory: { type: String, trim: true, required: true, index: true },
    description: { type: String, trim: true, required: true },
    responsibilities: [{ type: String, trim: true }],
    requiredSkills: [careerSkillReqSchema],
    preferredSkills: [{ type: String, trim: true }],
    educationPathways: [{ type: String, trim: true }],
    relevantSubjects: [{ type: String, trim: true }],
    toolsAndTechnologies: [{ type: String, trim: true }],
    exampleProjects: [{ type: String, trim: true }],
    typicalEntryRequirements: { type: String, trim: true, default: '' },
    experienceLevel: { type: String, enum: ['entry', 'mid', 'senior'], default: 'entry' },
    requiredCsFundamentals: [{ type: String, trim: true }],
    recommendedLanguages: [{ type: String, trim: true }],
    prerequisites: [{ type: String, trim: true }],
    recommendedResourceIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'LearningResource' }],
    roadmapTemplateId: { type: mongoose.Schema.Types.ObjectId, ref: 'RoadmapTemplate', default: null },
    interestTags: [{ type: String, trim: true }],
    workPreferences: [{ type: String, trim: true }],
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

careerSchema.index({ title: 'text', description: 'text' });

export default mongoose.model('Career', careerSchema);

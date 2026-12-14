import mongoose from 'mongoose';

const skillGapItemSchema = new mongoose.Schema(
  {
    skillName: { type: String, required: true, trim: true },
    currentProficiency: { type: Number, min: 0, max: 5, default: 0 },
    requiredProficiency: { type: Number, min: 1, max: 5, default: 3 },
    gap: { type: Number, min: 0, max: 5, default: 0 },
    importance: { type: String, enum: ['must-have', 'good-to-have'], default: 'must-have' },
    industryRelevance: { type: Number, min: 0, max: 100, default: 50 },
    priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
    status: { type: String, enum: ['missing', 'needs_improvement', 'met'], default: 'missing' },
    suggestedAction: { type: String, trim: true, default: '' },
    isAssessmentValidated: { type: Boolean, default: false },
  },
  { _id: false }
);

const skillGapReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    careerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Career', required: true, index: true },
    careerTitle: { type: String, required: true, trim: true },
    profileNotice: { type: String, trim: true, default: '' },
    hasMarketSnapshot: { type: Boolean, default: false },
    overallReadinessPercent: { type: Number, min: 0, max: 100, default: 0 },
    items: [skillGapItemSchema],
    missingSkills: [{ type: String, trim: true }],
    highPrioritySkills: [{ type: String, trim: true }],
    mediumPrioritySkills: [{ type: String, trim: true }],
    analyzedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

skillGapReportSchema.index({ userId: 1, analyzedAt: -1 });

export default mongoose.model('SkillGapReport', skillGapReportSchema);

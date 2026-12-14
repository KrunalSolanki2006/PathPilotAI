import mongoose from 'mongoose';

const interviewTemplateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, unique: true },
    careerRole: { type: String, required: true, trim: true },
    interviewType: {
      type: String,
      enum: ['technical', 'subject', 'dsa', 'hr', 'mixed'],
      default: 'technical',
    },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    durationMinutes: { type: Number, min: 5, max: 90, default: 20 },
    questionCount: { type: Number, min: 1, max: 30, default: 5 },
    questionTypes: [{ type: String, trim: true }],
    questionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    questionDistribution: { type: String, trim: true, default: '60% Core, 40% Scenario' },
    evaluationRubric: {
      type: String,
      default:
        'Technical correctness, conceptual understanding, relevance, completeness, explanation clarity.',
    },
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

export default mongoose.model('InterviewTemplate', interviewTemplateSchema);

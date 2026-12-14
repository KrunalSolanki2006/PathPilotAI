import mongoose from 'mongoose';

const codingExampleSchema = new mongoose.Schema(
  {
    input: { type: String, default: '' },
    output: { type: String, default: '' },
    explanation: { type: String, default: '' },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    domainId: { type: mongoose.Schema.Types.ObjectId, ref: 'Domain', index: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', index: true },
    chapterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter', index: true },
    topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', index: true },
    skillId: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', index: true },

    questionType: {
      type: String,
      enum: ['interview', 'mcq', 'coding', 'aptitude'],
      default: 'mcq',
      index: true,
    },
    interviewCategory: {
      type: String,
      enum: ['foundational', 'conceptual', 'practical', 'scenario', 'advanced', 'hr', 'none'],
      default: 'none',
    },
    importanceLabel: {
      type: String,
      enum: ['Recommended Interview Question', 'Core Concept', 'Practice Question'],
      default: 'Core Concept',
    },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium', index: true },

    title: { type: String, trim: true, default: '' },
    question: { type: String, required: true, trim: true },
    shortAnswer: { type: String, default: '' },
    options: [{ type: String }],
    correctAnswer: { type: String, select: false, default: '' },
    explanation: { type: String, default: '' },
    relatedConcepts: [{ type: String, trim: true }],
    recommendedTopicTitle: { type: String, trim: true, default: '' },
    evaluationRubric: { type: String, default: '' },

    // Coding & metadata fields
    dsaCategory: { type: String, trim: true, default: '' },
    inputDescription: { type: String, default: '' },
    outputDescription: { type: String, default: '' },
    constraints: [{ type: String, trim: true }],
    examples: [codingExampleSchema],
    hints: [{ type: String, trim: true }],
    expectedComplexity: { type: String, trim: true, default: '' },
    referenceSolution: { type: String, default: '' },
    tags: [{ type: String, trim: true }],
    estimatedMinutes: { type: Number, default: 5 },

    // Aptitude category
    aptitudeCategory: { type: String, trim: true, default: '' },

    source: { type: String, trim: true, default: 'PathPilot CS Curriculum' },
    status: {
      type: String,
      enum: ['draft', 'under_review', 'active', 'published', 'archived'],
      default: 'active',
      index: true,
    },
  },
  { timestamps: true }
);

questionSchema.index({ questionType: 1, subjectId: 1, difficulty: 1 });
questionSchema.index({ title: 'text', question: 'text' });

export default mongoose.model('Question', questionSchema);

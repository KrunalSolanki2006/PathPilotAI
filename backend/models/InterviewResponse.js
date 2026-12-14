import mongoose from 'mongoose';

const evaluationSchema = new mongoose.Schema(
  {
    score: { type: Number, min: 0, max: 10, default: 0 },
    technicalCorrectness: { type: Number, min: 0, max: 10, default: 0 },
    conceptualUnderstanding: { type: Number, min: 0, max: 10, default: 0 },
    communication: { type: Number, min: 0, max: 10, default: 0 },
    problemSolving: { type: Number, min: 0, max: 10, default: 0 },
    relevance: { type: Number, min: 0, max: 10, default: 0 },
    completeness: { type: Number, min: 0, max: 10, default: 0 },
    explanationClarity: { type: Number, min: 0, max: 10, default: 0 },
    adaptability: { type: Number, min: 0, max: 10, default: 0 },
    strengths: [{ type: String, trim: true }],
    missingConcepts: [{ type: String, trim: true }],
    improvedSampleAnswer: { type: String, default: '' },
    suggestedRevisionTopics: [{ type: String, trim: true }],
    feedback: { type: String, default: '' },
  },
  { _id: false }
);

const interviewResponseSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InterviewSession',
      required: true,
      index: true,
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', default: null },
    questionText: { type: String, required: true },
    stage: { type: String, trim: true, default: '' },
    questionCategory: { type: String, trim: true, default: '' },
    isFollowUp: { type: Boolean, default: false },
    transcript: { type: String, default: '' },
    evaluation: { type: evaluationSchema, default: () => ({}) },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('InterviewResponse', interviewResponseSchema);

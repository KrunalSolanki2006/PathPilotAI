import mongoose from 'mongoose';

const interviewSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    careerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Career', index: true, default: null },
    careerTitle: { type: String, trim: true, default: 'General Technical' },
    interviewType: {
      type: String,
      enum: ['hr', 'technical', 'behavioural', 'subject', 'dsa', 'mixed'],
      default: 'technical',
    },
    experienceLevel: {
      type: String,
      enum: ['fresher', '0-2_years', '2-5_years', '5_plus_years'],
      default: 'fresher',
    },
    mode: { type: String, enum: ['voice', 'text'], default: 'voice' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    durationMinutes: { type: Number, default: 15 },
    selectedSubject: { type: String, trim: true, default: '' },
    selectedTopics: [{ type: String, trim: true }],
    technicalDepth: { type: String, trim: true, default: '' },
    programmingLanguage: { type: String, trim: true, default: '' },
    targetCompany: { type: String, trim: true, default: '' },
    interviewerName: { type: String, trim: true, default: 'Sarah Williams' },
    interviewerTitle: { type: String, trim: true, default: 'Senior Technical Interviewer' },
    currentStage: { type: String, trim: true, default: 'Introduction' },
    stageIndex: { type: Number, default: 0 },
    questionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    currentQuestionText: { type: String, default: '' },
    questionHistory: [{ type: String }],
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'abandoned'],
      default: 'in_progress',
    },
    overallScore: { type: Number, min: 0, max: 100, default: null },
    summaryFeedback: { type: String, default: '' },
    report: {
      performanceClassification: { type: String, default: '' },
      criterionScores: {
        technicalKnowledge: { type: Number, default: 0 },
        communication: { type: Number, default: 0 },
        problemSolving: { type: Number, default: 0 },
        structure: { type: Number, default: 0 },
        clarity: { type: Number, default: 0 },
        adaptability: { type: Number, default: 0 },
      },
      technicalPerformance: { type: Number, default: 0 },
      answerQuality: { type: Number, default: 0 },
      correctlyAnswered: { type: Number, default: 0 },
      needsImprovement: { type: Number, default: 0 },
      strengths: [{ type: String, trim: true }],
      weaknesses: [{ type: String, trim: true }],
      improvementRecommendations: [
        {
          weakness: { type: String, trim: true },
          recommendation: { type: String, trim: true },
        },
      ],
      weakTopics: [{ type: String, trim: true }],
      recommendedStudyMaterial: [{ title: String, path: String }],
      suggestedNextInterview: { type: String, default: '' },
      summaryFeedback: { type: String, default: '' },
    },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

interviewSessionSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model('InterviewSession', interviewSessionSchema);

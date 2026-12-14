import mongoose from 'mongoose';

const attemptAnswerSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
    selectedAnswer: { type: String, default: '' },
    codeSubmission: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    isCorrect: { type: Boolean, default: false },
  },
  { _id: false }
);

const assessmentAttemptSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', index: true, default: null },
    chapterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter', index: true, default: null },
    topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', index: true, default: null },
    attemptType: {
      type: String,
      enum: ['mcq', 'coding', 'aptitude'],
      default: 'mcq',
    },
    answers: [attemptAnswerSchema],
    score: { type: Number, default: 0 },
    totalQuestions: { type: Number, default: 0 },
    correctCount: { type: Number, default: 0 },
    incorrectCount: { type: Number, default: 0 },
    unattemptedCount: { type: Number, default: 0 },
    weakTopics: [{ type: String, trim: true }],
    startedAt: { type: Date, default: Date.now },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

assessmentAttemptSchema.index({ userId: 1, submittedAt: -1 });

export default mongoose.model('AssessmentAttempt', assessmentAttemptSchema);

import mongoose from 'mongoose';

const assessmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    domainId: { type: mongoose.Schema.Types.ObjectId, ref: 'Domain', default: null, index: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', default: null, index: true },
    topicIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Topic' }],
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    questionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    totalMarks: { type: Number, min: 1, default: 10 },
    timeLimitMinutes: { type: Number, min: 1, max: 180, default: 15 },
    questionCount: { type: Number, min: 1, default: 10 },
    randomizeOrder: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
      index: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Assessment', assessmentSchema);

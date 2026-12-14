import mongoose from 'mongoose';

const progressEventSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    eventType: {
      type: String,
      enum: [
        'topic_completed',
        'assessment_completed',
        'interview_completed',
        'roadmap_generated',
        'roadmap_updated',
        'task_started',
        'task_completed',
        'project_submitted',
        'skill_added',
        'skill_improved',
      ],
      required: true,
    },
    refModel: { type: String, default: '' },
    refId: { type: mongoose.Schema.Types.ObjectId, default: null },
    score: { type: Number, default: null },
    completionStatus: { type: String, default: '' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

progressEventSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model('ProgressEvent', progressEventSchema);

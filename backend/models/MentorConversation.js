import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const mentorConversationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, trim: true, default: 'Career Mentor Session' },
    careerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Career' },
    messages: [messageSchema],
  },
  { timestamps: true }
);

mentorConversationSchema.index({ userId: 1, updatedAt: -1 });

export default mongoose.model('MentorConversation', mentorConversationSchema);

import mongoose from 'mongoose';

const aiEvaluationSchema = new mongoose.Schema(
  {
    chapterRelevance: { type: Number, min: 0, max: 100, default: 0 },
    conceptCoverage: { type: Number, min: 0, max: 100, default: 0 },
    explanationQuality: { type: Number, min: 0, max: 100, default: 0 },
    practicalDemonstrations: { type: Number, min: 0, max: 100, default: 0 },
    channelCredibility: { type: Number, min: 0, max: 100, default: 0 },
    summary: { type: String, trim: true, default: '' },
    matchedSubtopics: [{ type: String, trim: true }],
    metadataLimited: { type: Boolean, default: true },
    evaluatedAt: { type: Date, default: null },
  },
  { _id: false }
);

const videoChapterSchema = new mongoose.Schema(
  {
    time: { type: String, trim: true, default: '' },
    title: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const learningResourceSchema = new mongoose.Schema(
  {
    domainId: { type: mongoose.Schema.Types.ObjectId, ref: 'Domain', index: true, default: null },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', index: true, default: null },
    chapterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chapter', index: true, default: null },
    topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', index: true, default: null },
    skillId: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', index: true, default: null },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '' },
    provider: { type: String, trim: true, default: 'Official Docs' },
    author: { type: String, trim: true, default: '' },
    url: { type: String, required: true, trim: true },
    resourceType: {
      type: String,
      enum: [
        'article',
        'documentation',
        'video',
        'youtube_video',
        'youtube_playlist',
        'tutorial',
        'pdf',
        'practice',
        'coding_exercise',
        'course',
      ],
      default: 'documentation',
    },
    videoId: { type: String, trim: true, default: '', index: true },
    channelName: { type: String, trim: true, default: '' },
    channelUrl: { type: String, trim: true, default: '' },
    thumbnailUrl: { type: String, trim: true, default: '' },
    duration: { type: String, trim: true, default: '' },
    viewCount: { type: Number, default: null },
    publishedAt: { type: Date, default: null },
    videoChapters: [videoChapterSchema],
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    estimatedMinutes: { type: Number, min: 1, max: 600, default: 20 },
    tags: [{ type: String, trim: true }],
    language: { type: String, trim: true, default: 'English' },
    isFree: { type: Boolean, default: true },
    isOfficial: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: true },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'unavailable', 'invalid'],
      default: 'verified',
      index: true,
    },
    approvalStatus: {
      type: String,
      enum: ['discovered', 'under_review', 'approved', 'rejected', 'unavailable', 'archived'],
      default: 'approved',
      index: true,
    },
    aiRelevanceScore: { type: Number, min: 0, max: 100, default: null },
    aiCategory: {
      type: String,
      enum: ['Excellent Match', 'Good Match', 'Partially Relevant', 'Not Relevant', ''],
      default: '',
    },
    aiEvaluationDetails: { type: aiEvaluationSchema, default: null },
    verificationSource: { type: String, trim: true, default: '' },
    rejectionReason: { type: String, trim: true, default: '' },
    reviewHistory: [
      {
        action: { type: String, trim: true, default: '' },
        reason: { type: String, trim: true, default: '' },
        adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
        at: { type: Date, default: Date.now },
      },
    ],
    discoveryProvider: { type: String, trim: true, default: '' },
    searchQueryUsed: { type: String, trim: true, default: '' },
    displayOrder: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'published',
      index: true,
    },
    verifiedAt: { type: Date, default: Date.now },
    lastRefreshedAt: { type: Date, default: null },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

learningResourceSchema.index({ topicId: 1, isPublished: 1, status: 1 });
learningResourceSchema.index({ domainId: 1, subjectId: 1, chapterId: 1, approvalStatus: 1 });
learningResourceSchema.index({ chapterId: 1, videoId: 1 });
learningResourceSchema.index({ chapterId: 1, url: 1 });

export default mongoose.model('LearningResource', learningResourceSchema);

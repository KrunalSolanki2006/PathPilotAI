import mongoose from 'mongoose';

const jobListingSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    company: { type: String, trim: true, default: 'Unknown' },
    location: { type: String, trim: true, default: 'India' },
    description: { type: String, trim: true, default: '' },
    requirements: [{ type: String, trim: true }],
    skills: [{ type: String, trim: true }],
    qualifications: [{ type: String, trim: true }],
    experience: { type: String, trim: true, default: '' },
    postedAt: { type: String, trim: true, default: '' },
    source: { type: String, trim: true, default: 'Google Jobs' },
    jobLink: { type: String, trim: true, default: '' },
    retrievedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const extractedSkillSchema = new mongoose.Schema(
  {
    skillName: { type: String, trim: true, required: true },
    frequency: { type: Number, default: 1 },
    supportingListingsCount: { type: Number, default: 1 },
    sourceJobReferences: [{ type: String, trim: true }],
    experienceContext: { type: String, trim: true, default: 'Entry-level / Fresher' },
    lastUpdatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const jobMarketSnapshotSchema = new mongoose.Schema(
  {
    careerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Career', required: true, index: true },
    searchQuery: { type: String, required: true, trim: true },
    location: { type: String, trim: true, default: 'India' },
    jobs: [jobListingSchema],
    extractedSkills: [extractedSkillSchema],
    totalListings: { type: Number, default: 0 },
    fetchedAt: { type: Date, default: Date.now, index: true },
    expiresAt: { type: Date, required: true, index: true },
    source: { type: String, default: 'serpapi' },
    refreshStatus: { type: String, enum: ['success', 'empty', 'error'], default: 'success' },
    errorMessage: { type: String, default: '' },
  },
  { timestamps: true }
);

jobMarketSnapshotSchema.index({ careerId: 1, fetchedAt: -1 });

export default mongoose.model('JobMarketSnapshot', jobMarketSnapshotSchema);

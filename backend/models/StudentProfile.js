import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    projectType: { type: String, enum: ['academic', 'personal'], default: 'personal' },
    description: { type: String, trim: true, default: '' },
    techStack: [{ type: String, trim: true }],
    repoUrl: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const internshipSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    duration: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const certificationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    issuer: { type: String, trim: true, default: '' },
    year: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const studentProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    // Personal Information
    college: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },

    // Education
    degree: { type: String, trim: true, default: '' },
    branch: { type: String, trim: true, default: '' },
    semester: { type: Number, min: 1, max: 12, default: null },
    graduationYear: { type: Number, min: 2020, max: 2035, default: null },
    relevantSubjects: [{ type: String, trim: true }],

    // Technical Knowledge
    programmingLanguages: [{ type: String, trim: true }],
    skills: [
      {
        skillId: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill' },
        name: { type: String, trim: true },
        proficiency: {
          type: String,
          enum: ['beginner', 'intermediate', 'advanced'],
          default: 'beginner',
        },
      },
    ],
    developmentDomains: [{ type: String, trim: true }],
    toolsAndTechnologies: [{ type: String, trim: true }],

    // Interests
    interests: [{ type: String, trim: true }],

    // Experience
    projects: [projectSchema],
    internships: [internshipSchema],
    certifications: [certificationSchema],

    // Career Goals
    desiredCareer: { type: String, trim: true, default: '' },
    targetCareers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Career' }],
    preferredTechnology: { type: String, trim: true, default: '' },
    preferredStudyHours: { type: Number, min: 0.5, max: 16, default: 2 },

    // Learning Hub Progress & Bookmarks
    bookmarkedTopicIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Topic' }],
    completedTopicIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Topic' }],

    // Question Bank Bookmarks & Practice States
    bookmarkedQuestionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    practicedQuestionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    understoodQuestionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    reviewLaterQuestionIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  },
  {
    timestamps: true,
  }
);

const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);
export default StudentProfile;

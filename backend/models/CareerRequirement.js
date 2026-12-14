import mongoose from 'mongoose';

const careerRequirementSchema = new mongoose.Schema(
  {
    careerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Career', required: true, index: true },
    skillId: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', required: true, index: true },
    importance: { type: String, enum: ['must-have', 'good-to-have'], default: 'must-have' },
    minimumProficiency: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate',
    },
    weight: { type: Number, min: 1, max: 10, default: 5 },
  },
  { timestamps: true }
);

careerRequirementSchema.index({ careerId: 1, skillId: 1 }, { unique: true });

export default mongoose.model('CareerRequirement', careerRequirementSchema);

import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import { ApiError } from '../utils/apiError.js';

export const computeProfileCompletion = (user, profile) => {
  const checks = [
    Boolean(user?.name?.trim()),
    Boolean(profile?.college?.trim()),
    Boolean(profile?.location?.trim()),
    Boolean(profile?.degree?.trim()),
    Boolean(profile?.branch?.trim()),
    Boolean(profile?.semester),
    Boolean(profile?.graduationYear),
    (profile?.programmingLanguages?.length || 0) > 0,
    (profile?.skills?.length || 0) > 0,
    (profile?.interests?.length || 0) > 0,
    Boolean(profile?.desiredCareer?.trim()),
    Boolean(profile?.preferredStudyHours),
  ];
  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
};

export const getStudentProfile = async (userId) => {
  const user = await User.findById(userId).select('name email role status createdAt');
  if (!user) throw new ApiError(404, 'Student account not found.');

  let profile = await StudentProfile.findOne({ userId });
  if (!profile) {
    profile = await StudentProfile.create({ userId });
  }

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    profile,
    completionPercentage: computeProfileCompletion(user, profile),
  };
};

export const updateStudentProfile = async (userId, payload) => {
  const { name, ...profileFields } = payload;

  if (name) {
    await User.findByIdAndUpdate(userId, { name }, { runValidators: true });
  }

  const profile = await StudentProfile.findOneAndUpdate(
    { userId },
    { $set: profileFields },
    { new: true, upsert: true, runValidators: true }
  );

  const user = await User.findById(userId).select('name email role status');

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    profile,
    completionPercentage: computeProfileCompletion(user, profile),
  };
};

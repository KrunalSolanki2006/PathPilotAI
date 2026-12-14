import { asyncHandler, ApiError } from '../utils/apiError.js';
import { updateProfileSchema } from '../validators/profileValidator.js';
import { getStudentProfile, updateStudentProfile } from '../services/profileService.js';

export const getProfile = asyncHandler(async (req, res) => {
  const data = await getStudentProfile(req.user._id);
  res.status(200).json({
    success: true,
    data,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    throw new ApiError(400, details[0]?.message || 'Invalid profile data', details);
  }

  const data = await updateStudentProfile(req.user._id, parsed.data);
  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data,
  });
});

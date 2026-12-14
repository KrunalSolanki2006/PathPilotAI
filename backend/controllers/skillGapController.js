import { asyncHandler, ApiError } from '../utils/apiError.js';
import { analyzeSkillGap, getLatestSkillGapReport } from '../services/skillGapService.js';

export const analyze = asyncHandler(async (req, res) => {
  const { careerId } = req.body;
  if (!careerId) {
    throw new ApiError(400, 'Please select a career to analyze.');
  }

  const report = await analyzeSkillGap(req.user._id, careerId);
  res.status(201).json({
    success: true,
    message: 'Skill gap analysis completed and saved.',
    data: { report },
  });
});

export const getLatest = asyncHandler(async (req, res) => {
  const report = await getLatestSkillGapReport(req.user._id);
  res.status(200).json({
    success: true,
    data: { report },
  });
});

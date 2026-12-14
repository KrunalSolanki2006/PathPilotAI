import { asyncHandler } from '../utils/apiError.js';
import {
  getProgressOverview,
  getProgressSkills,
  getProgressHistory,
} from '../services/progressService.js';

export const overview = asyncHandler(async (req, res) => {
  const data = await getProgressOverview(req.user._id);
  res.status(200).json({ success: true, data });
});

export const skills = asyncHandler(async (req, res) => {
  const data = await getProgressSkills(req.user._id);
  res.status(200).json({ success: true, data });
});

export const history = asyncHandler(async (req, res) => {
  const events = await getProgressHistory(req.user._id);
  res.status(200).json({ success: true, data: { events } });
});

import { asyncHandler, ApiError } from '../utils/apiError.js';
import {
  generatePersonalizedRoadmap,
  getCurrentRoadmap,
  getRoadmapById,
  updateRoadmapTask,
} from '../services/roadmapService.js';

export const generate = asyncHandler(async (req, res) => {
  const { careerId } = req.body;
  if (!careerId) throw new ApiError(400, 'Please select a career to generate a roadmap.');

  const roadmap = await generatePersonalizedRoadmap(req.user._id, careerId);
  res.status(201).json({
    success: true,
    message: `Generated personalized roadmap v${roadmap.version}.`,
    data: { roadmap },
  });
});

export const getCurrent = asyncHandler(async (req, res) => {
  const data = await getCurrentRoadmap(req.user._id);
  res.status(200).json({ success: true, data });
});

export const getById = asyncHandler(async (req, res) => {
  const roadmap = await getRoadmapById(req.user._id, req.params.roadmapId);
  res.status(200).json({ success: true, data: { roadmap } });
});

export const patchTask = asyncHandler(async (req, res) => {
  const { status, submissionUrl } = req.body;
  const allowedStatuses = ['not_started', 'in_progress', 'completed', 'needs_revision'];
  if (status && !allowedStatuses.includes(status)) {
    throw new ApiError(400, 'Invalid task status.');
  }

  const roadmap = await updateRoadmapTask(
    req.user._id,
    req.params.roadmapId,
    req.params.taskId,
    { status, submissionUrl }
  );

  res.status(200).json({
    success: true,
    message: 'Roadmap task updated.',
    data: { roadmap },
  });
});

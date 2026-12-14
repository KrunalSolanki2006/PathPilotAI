import { asyncHandler } from '../utils/apiError.js';
import {
  submitAssessmentAttempt,
  getAssessmentAttemptById,
  listAssessmentAttempts,
} from '../services/assessmentService.js';

export const createAttempt = asyncHandler(async (req, res) => {
  const data = await submitAssessmentAttempt(req.user._id, req.body);
  res.status(201).json({
    success: true,
    message: 'Assessment submitted and graded.',
    data,
  });
});

export const getAttempt = asyncHandler(async (req, res) => {
  const attempt = await getAssessmentAttemptById(req.user._id, req.params.attemptId);
  res.status(200).json({ success: true, data: { attempt } });
});

export const getAttempts = asyncHandler(async (req, res) => {
  const attempts = await listAssessmentAttempts(req.user._id);
  res.status(200).json({ success: true, data: { attempts } });
});

import { asyncHandler, ApiError } from '../utils/apiError.js';
import {
  createInterviewSession,
  submitTextAnswer,
  submitVoiceAnswer,
  finishInterviewSession,
  listInterviewSessions,
  getInterviewSessionDetail,
} from '../services/interviewService.js';

export const startInterview = asyncHandler(async (req, res) => {
  const data = await createInterviewSession(req.user._id, req.body);
  res.status(201).json({ success: true, data });
});

export const getInterviews = asyncHandler(async (req, res) => {
  const sessions = await listInterviewSessions(req.user._id);
  res.status(200).json({ success: true, data: { sessions } });
});

export const getInterview = asyncHandler(async (req, res) => {
  const data = await getInterviewSessionDetail(req.user._id, req.params.sessionId);
  res.status(200).json({ success: true, data });
});

export const postVoiceAnswer = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Audio recording file is required.');
  }
  const data = await submitVoiceAnswer(req.user._id, req.params.sessionId, req.file);
  res.status(200).json({ success: true, data });
});

export const postTextAnswer = asyncHandler(async (req, res) => {
  const { transcript } = req.body;
  const data = await submitTextAnswer(req.user._id, req.params.sessionId, transcript);
  res.status(200).json({ success: true, data });
});

export const finishInterview = asyncHandler(async (req, res) => {
  const data = await finishInterviewSession(req.user._id, req.params.sessionId);
  res.status(200).json({
    success: true,
    message: 'Interview completed and performance report generated.',
    data,
  });
});

export const getInterviewReport = asyncHandler(async (req, res) => {
  const data = await getInterviewSessionDetail(req.user._id, req.params.sessionId);
  res.status(200).json({ success: true, data });
});

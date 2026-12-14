import { asyncHandler } from '../utils/apiError.js';
import {
  listQuestions,
  getQuestionById,
  toggleQuestionUserState,
} from '../services/questionService.js';

export const getQuestions = asyncHandler(async (req, res) => {
  const questions = await listQuestions(req.user._id, req.query);
  res.status(200).json({ success: true, data: { questions } });
});

export const getQuestion = asyncHandler(async (req, res) => {
  const question = await getQuestionById(req.params.questionId);
  res.status(200).json({ success: true, data: { question } });
});

export const toggleQuestionState = asyncHandler(async (req, res) => {
  const { stateKey } = req.body;
  const data = await toggleQuestionUserState(req.user._id, req.params.questionId, stateKey);
  res.status(200).json({ success: true, data });
});

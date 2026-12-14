import { asyncHandler } from '../utils/apiError.js';
import {
  sendMentorMessage,
  listConversations,
  getConversationById,
} from '../services/mentorService.js';

export const chat = asyncHandler(async (req, res) => {
  const { conversationId, message, activeTopicId } = req.body;
  const data = await sendMentorMessage(req.user._id, {
    conversationId,
    message,
    activeTopicId,
  });
  res.status(200).json({ success: true, data });
});

export const getConversations = asyncHandler(async (req, res) => {
  const conversations = await listConversations(req.user._id);
  res.status(200).json({ success: true, data: { conversations } });
});

export const getConversation = asyncHandler(async (req, res) => {
  const conversation = await getConversationById(req.user._id, req.params.id);
  res.status(200).json({ success: true, data: { conversation } });
});

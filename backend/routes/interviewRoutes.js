import { Router } from 'express';
import multer from 'multer';
import {
  startInterview,
  getInterviews,
  getInterview,
  postVoiceAnswer,
  postTextAnswer,
  finishInterview,
  getInterviewReport,
} from '../controllers/interviewController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

const router = Router();
router.use(protect, authorizeRoles('student'));

router.post('/', startInterview);
router.get('/', getInterviews);
router.get('/:sessionId', getInterview);
router.post('/:sessionId/voice-answer', upload.single('audio'), postVoiceAnswer);
router.post('/:sessionId/text-answer', postTextAnswer);
router.post('/:sessionId/finish', finishInterview);
router.get('/:sessionId/report', getInterviewReport);

export default router;

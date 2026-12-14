import { Router } from 'express';
import {
  getQuestions,
  getQuestion,
  toggleQuestionState,
} from '../controllers/questionController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();
router.use(protect, authorizeRoles('student'));

router.get('/', getQuestions);
router.get('/:questionId', getQuestion);
router.post('/:questionId/state', toggleQuestionState);

export default router;

import { Router } from 'express';
import { createAttempt, getAttempt, getAttempts } from '../controllers/assessmentController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();
router.use(protect, authorizeRoles('student'));

router.get('/attempts', getAttempts);
router.post('/attempts', createAttempt);
router.get('/attempts/:attemptId', getAttempt);

export default router;

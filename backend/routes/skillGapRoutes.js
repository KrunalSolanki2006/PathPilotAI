import { Router } from 'express';
import { analyze, getLatest } from '../controllers/skillGapController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorizeRoles('student'));

router.post('/analyze', analyze);
router.get('/latest', getLatest);

export default router;

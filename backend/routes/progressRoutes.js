import { Router } from 'express';
import { overview, skills, history } from '../controllers/progressController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();
router.use(protect, authorizeRoles('student'));

router.get('/overview', overview);
router.get('/skills', skills);
router.get('/history', history);

export default router;

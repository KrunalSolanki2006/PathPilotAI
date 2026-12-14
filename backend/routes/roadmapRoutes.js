import { Router } from 'express';
import { generate, getCurrent, getById, patchTask } from '../controllers/roadmapController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();
router.use(protect, authorizeRoles('student'));

router.post('/generate', generate);
router.get('/current', getCurrent);
router.get('/:roadmapId', getById);
router.patch('/:roadmapId/tasks/:taskId', patchTask);

export default router;

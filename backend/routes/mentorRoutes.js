import { Router } from 'express';
import { chat, getConversations, getConversation } from '../controllers/mentorController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();
router.use(protect, authorizeRoles('student'));

router.post('/chat', chat);
router.get('/conversations', getConversations);
router.get('/conversations/:id', getConversation);

export default router;

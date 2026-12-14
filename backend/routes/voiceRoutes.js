import { Router } from 'express';
import multer from 'multer';
import { transcribe, speak } from '../controllers/voiceController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

const router = Router();
router.use(protect, authorizeRoles('student'));

router.post('/transcribe', upload.single('audio'), transcribe);
router.post('/speak', speak);

export default router;

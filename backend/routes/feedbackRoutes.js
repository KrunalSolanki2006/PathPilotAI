import { Router } from 'express';
import Feedback from '../models/Feedback.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { asyncHandler, ApiError } from '../utils/apiError.js';

const router = Router();
router.use(protect, authorizeRoles('student'));

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { category = 'general', subject, message, rating } = req.body;
    if (!subject?.trim() || !message?.trim()) {
      throw new ApiError(400, 'Subject and message are required.');
    }

    const fb = await Feedback.create({
      userId: req.user._id,
      category,
      subject: subject.trim(),
      message: message.trim(),
      rating: rating ? Math.max(1, Math.min(5, Number(rating))) : null,
      status: 'new',
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your feedback has been submitted.',
      data: {
        feedback: {
          id: fb._id,
          category: fb.category,
          subject: fb.subject,
          message: fb.message,
          rating: fb.rating,
          status: fb.status,
          createdAt: fb.createdAt,
        },
      },
    });
  })
);

router.get(
  '/mine',
  asyncHandler(async (req, res) => {
    // Explicitly exclude internal adminNote & reviewedBy
    const items = await Feedback.find({ userId: req.user._id })
      .select('category subject message rating status createdAt')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    res.status(200).json({ success: true, data: { feedback: items } });
  })
);

export default router;

import express from 'express';
import { protect, isEnrolled } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get lessons for a course
// @route   GET /api/lessons/:courseId
// @access  Private/Enrolled
router.get('/:courseId', protect, isEnrolled, async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Get course lessons - coming soon',
    data: []
  });
});

export default router;

import express from 'express';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// @desc    Get user's progress for a course
// @route   GET /api/progress/:courseId
// @access  Private
router.get('/:courseId', async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Get course progress - coming soon',
    data: {}
  });
});

// @desc    Update lesson progress
// @route   PUT /api/progress/:courseId/lesson/:lessonId
// @access  Private
router.put('/:courseId/lesson/:lessonId', async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Update lesson progress - coming soon',
    data: {}
  });
});

export default router;

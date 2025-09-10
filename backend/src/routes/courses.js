import express from 'express';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get all courses
// @route   GET /api/courses
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Get all courses - coming soon',
    data: []
  });
});

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Get single course - coming soon',
    data: {}
  });
});

// @desc    Create new course
// @route   POST /api/courses
// @access  Private/Instructor
router.post('/', protect, authorize('instructor', 'admin'), async (req, res) => {
  res.status(201).json({
    success: true,
    message: 'Create course - coming soon',
    data: {}
  });
});

export default router;

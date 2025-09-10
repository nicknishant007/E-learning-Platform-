import express from 'express';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// @desc    Get all users (admin only)
// @route   GET /api/users
// @access  Private/Admin
router.get('/', authorize('admin'), async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Get all users - coming soon',
    data: []
  });
});

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
router.get('/:id', async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Get user by ID - coming soon',
    data: {}
  });
});

export default router;

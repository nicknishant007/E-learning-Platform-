import express from 'express';
import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  updatePassword,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification,
  uploadAvatar,
  deleteAccount
} from '../controllers/auth.js';
import { protect, userRateLimit } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', userRateLimit(5, 15 * 60 * 1000), login); // 5 attempts per 15 minutes
router.post('/forgot-password', userRateLimit(3, 60 * 60 * 1000), forgotPassword); // 3 attempts per hour
router.put('/reset-password/:resetToken', resetPassword);
router.get('/verify-email/:token', verifyEmail);

// Protected routes
router.use(protect); // All routes below this will be protected

router.post('/logout', logout);
router.get('/me', getMe);
router.put('/profile', updateProfile);
router.put('/password', updatePassword);
router.post('/resend-verification', resendVerification);
router.post('/avatar', uploadAvatar); // TODO: Add multer middleware
router.delete('/account', deleteAccount);

export default router;

import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, googleLogin, me } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/error.js';

const router = Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validate,
  register
);
router.post(
  '/login',
  [body('email').isEmail().withMessage('Valid email is required'), body('password').notEmpty().withMessage('Password is required')],
  validate,
  login
);
router.post(
  '/google',
  [body('credential').isString().withMessage('Missing Google credential').bail().notEmpty().withMessage('Missing Google credential')],
  validate,
  googleLogin
);
router.get('/me', protect, me);

export default router;

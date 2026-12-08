import { Router } from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/error.js';
import { STATUSES } from '../models/Job.js';
import { getJobs, getJob, createJob, updateJob, deleteJob, moveJob, getStats, matchJob } from '../controllers/jobController.js';

const router = Router();
router.use(protect);

router.get('/stats', getStats);
router
  .route('/')
  .get(getJobs)
  .post(
    [
      body('company').trim().notEmpty().withMessage('Company is required'),
      body('position').trim().notEmpty().withMessage('Position is required'),
      body('status').optional().isIn(STATUSES).withMessage('Invalid status'),
    ],
    validate,
    createJob
  );
router.route('/:id').get(getJob).patch(updateJob).delete(deleteJob);
router.patch(
  '/:id/move',
  [body('status').isIn(STATUSES).withMessage('Invalid status'), body('index').isInt({ min: 0 }).withMessage('Invalid index')],
  validate,
  moveJob
);

// AI calls cost money: allow each user 10 analyses per 10 minutes.
const matchLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 10,
  keyGenerator: (req) => req.userId,
  message: { message: 'Too many match requests. Please wait a few minutes and try again.' },
});
router.post('/:id/match', matchLimiter, matchJob);

export default router;

import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/error.js';
import { STATUSES } from '../models/Job.js';
import { getJobs, getJob, createJob, updateJob, deleteJob, moveJob, getStats } from '../controllers/jobController.js';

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

export default router;

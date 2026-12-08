import { Router } from 'express';
import multer from 'multer';
import { protect } from '../middleware/auth.js';
import { uploadResume, getResume, deleteResume } from '../controllers/resumeController.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') return cb(null, true);
    const err = new Error('Only PDF files are allowed');
    err.status = 400;
    cb(err);
  },
});

const router = Router();
router.use(protect);
router.route('/').get(getResume).post(upload.single('resume'), uploadResume).delete(deleteResume);

export default router;

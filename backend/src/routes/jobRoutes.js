import { Router } from 'express';

import {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
} from '../controllers/jobController.js';
import { protect } from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import {
  createJobValidation,
  updateJobValidation,
  jobIdValidation,
  getJobsQueryValidation,
} from '../validators/jobValidators.js';

const router = Router();

// All /api/jobs endpoints require a valid JWT
router.use(protect);

router.post('/', createJobValidation, validate, createJob);
router.get('/', getJobsQueryValidation, validate, getJobs);
router.get('/:id', jobIdValidation, validate, getJobById);
router.put('/:id', updateJobValidation, validate, updateJob);
router.patch('/:id', updateJobValidation, validate, updateJob);
router.delete('/:id', jobIdValidation, validate, deleteJob);

export default router;

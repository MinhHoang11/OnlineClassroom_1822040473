import { Router } from 'express';
import {
  downloadSubmissionFile,
  getMyGrades,
  getPendingSubmissions,
  gradeSubmission,
} from '../controllers/submissionController.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();

router.get('/me', protect, authorize('student'), getMyGrades);
router.get('/pending', protect, authorize('teacher'), getPendingSubmissions);
router.put('/:id/grade', protect, authorize('teacher'), gradeSubmission);
router.get('/:id/download', protect, downloadSubmissionFile);

export default router;

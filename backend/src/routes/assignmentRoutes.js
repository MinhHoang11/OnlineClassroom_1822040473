import { Router } from 'express';
import { deleteAssignment, downloadAttachment, getAssignment, updateAssignment } from '../controllers/assignmentController.js';
import { getUpcomingAssignments } from '../controllers/enrollmentController.js';
import { listSubmissions, submitAssignment } from '../controllers/submissionController.js';
import { authorize, protect } from '../middleware/auth.js';
import { uploadAttachment, uploadSubmission } from '../middleware/upload.js';

const router = Router();

router.get('/upcoming', protect, authorize('student'), getUpcomingAssignments);
router.get('/:id', protect, getAssignment);
router.put('/:id', protect, authorize('teacher', 'admin'), uploadAttachment, updateAssignment);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteAssignment);
router.get('/:id/attachment', protect, downloadAttachment);
router.post('/:id/submissions', protect, authorize('student'), uploadSubmission, submitAssignment);
router.get('/:id/submissions', protect, authorize('teacher', 'admin'), listSubmissions);

export default router;

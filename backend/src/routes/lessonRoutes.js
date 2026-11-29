import { Router } from 'express';
import { markLessonComplete, unmarkLessonComplete } from '../controllers/enrollmentController.js';
import { deleteLesson, downloadLessonFile, getLesson, updateLesson } from '../controllers/lessonController.js';
import { authorize, protect } from '../middleware/auth.js';
import { uploadMaterial } from '../middleware/upload.js';

const router = Router();

router.get('/:id', protect, getLesson);
router.put('/:id', protect, authorize('teacher', 'admin'), uploadMaterial, updateLesson);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteLesson);
router.get('/:id/download', protect, downloadLessonFile);
router.post('/:id/complete', protect, authorize('student'), markLessonComplete);
router.delete('/:id/complete', protect, authorize('student'), unmarkLessonComplete);

export default router;

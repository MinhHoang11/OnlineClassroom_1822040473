import { Router } from 'express';
import { createAssignment, listAssignments } from '../controllers/assignmentController.js';
import {
  createCourse,
  deleteCourse,
  getCourse,
  getCourseStudents,
  getTeachingCourses,
  listCourses,
  removeStudent,
  updateCourse,
} from '../controllers/courseController.js';
import { enroll, unenroll } from '../controllers/enrollmentController.js';
import { createLesson, listLessons, reorderLessons } from '../controllers/lessonController.js';
import { authorize, optionalAuth, protect } from '../middleware/auth.js';
import { uploadAttachment, uploadMaterial, uploadThumbnail } from '../middleware/upload.js';

const router = Router();

// Khóa học
router.get('/', optionalAuth, listCourses);
router.get('/teaching', protect, authorize('teacher'), getTeachingCourses);
router.post('/', protect, authorize('teacher'), uploadThumbnail, createCourse);
router.get('/:id', optionalAuth, getCourse);
router.put('/:id', protect, authorize('teacher', 'admin'), uploadThumbnail, updateCourse);
router.delete('/:id', protect, authorize('teacher', 'admin'), deleteCourse);

// Sinh viên trong lớp
router.get('/:id/students', protect, authorize('teacher', 'admin'), getCourseStudents);
router.delete('/:id/students/:studentId', protect, authorize('teacher', 'admin'), removeStudent);

// Ghi danh
router.post('/:id/enroll', protect, authorize('student'), enroll);
router.delete('/:id/enroll', protect, authorize('student'), unenroll);

// Bài học / tài liệu của khóa học
router.get('/:id/lessons', protect, listLessons);
router.post('/:id/lessons', protect, authorize('teacher'), uploadMaterial, createLesson);
router.put('/:id/lessons/reorder', protect, authorize('teacher'), reorderLessons);

// Bài tập của khóa học
router.get('/:id/assignments', protect, listAssignments);
router.post('/:id/assignments', protect, authorize('teacher'), uploadAttachment, createAssignment);

export default router;

import { Router } from 'express';
import {
  getStats,
  listAllCourses,
  listUsers,
  lockUser,
  unlockUser,
  updateCourseStatus,
} from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();

// Mọi route quản trị đều yêu cầu đăng nhập với vai trò Admin
router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', listUsers);
router.patch('/users/:id/lock', lockUser);
router.patch('/users/:id/unlock', unlockUser);
router.get('/courses', listAllCourses);
router.patch('/courses/:id/status', updateCourseStatus);

export default router;

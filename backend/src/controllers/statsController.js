// Số liệu công khai cho trang chủ
import { Category, Course, Enrollment, User } from '../models/index.js';
import { sendSuccess } from '../utils/helpers.js';

// GET /api/stats/public
export async function getPublicStats(_req, res) {
  const [courses, teachers, students, enrollments, categories] = await Promise.all([
    Course.countDocuments({ status: 'open' }),
    User.countDocuments({ role: 'teacher', isLocked: false }),
    User.countDocuments({ role: 'student', isLocked: false }),
    Enrollment.countDocuments(),
    Category.countDocuments(),
  ]);
  sendSuccess(res, { courses, teachers, students, enrollments, categories });
}

// GET /api/health
export function healthCheck(_req, res) {
  sendSuccess(res, { status: 'ok', time: new Date() }, { message: 'API Lớp học trực tuyến đang hoạt động' });
}

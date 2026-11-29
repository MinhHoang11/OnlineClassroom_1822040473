// Kiểm tra quyền truy cập khóa học: chủ khóa học (giảng viên), admin, hoặc sinh viên đã ghi danh
import { Course, Enrollment } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { assertObjectId, sameId } from '../utils/helpers.js';

export async function findCourseOr404(id, populate = false) {
  assertObjectId(id, 'ID khóa học');
  const query = Course.findById(id);
  if (populate) query.populate('teacher', 'name email bio').populate('category', 'name slug color');
  const course = await query;
  if (!course) throw ApiError.notFound('Không tìm thấy khóa học');
  return course;
}

export const isCourseOwner = (course, user) => Boolean(user) && sameId(course.teacher, user._id);

export const canManageCourse = (course, user) =>
  Boolean(user) && (user.role === 'admin' || (user.role === 'teacher' && isCourseOwner(course, user)));

// Giảng viên chỉ quản lý được khóa học của mình (admin quản lý được tất cả)
export function requireManage(course, user) {
  if (!canManageCourse(course, user)) throw ApiError.forbidden('Bạn chỉ được quản lý khóa học do mình phụ trách');
}

// Chỉ giảng viên phụ trách mới được thêm/sửa nội dung giảng dạy
export function requireOwner(course, user) {
  if (!isCourseOwner(course, user)) throw ApiError.forbidden('Chỉ giảng viên phụ trách khóa học mới được thực hiện thao tác này');
}

// Trả về { manage, enrollment } nếu người dùng được xem nội dung khóa học, ngược lại null
export async function getCourseAccess(course, user) {
  if (!user) return null;
  if (canManageCourse(course, user)) return { manage: true, enrollment: null };
  if (user.role === 'student') {
    const enrollment = await Enrollment.findOne({ course: course._id, student: user._id });
    if (enrollment) return { manage: false, enrollment };
  }
  return null;
}

export async function requireCourseAccess(course, user) {
  const access = await getCourseAccess(course, user);
  if (!access) throw ApiError.forbidden('Bạn cần ghi danh khóa học này để xem nội dung');
  return access;
}

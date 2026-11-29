// Chức năng quản trị: thống kê, quản lý người dùng (khóa/mở khóa), quản lý khóa học toàn hệ thống
import { Assignment, Category, Course, Enrollment, Lesson, Submission, User } from '../models/index.js';
import { COURSE_STATUS } from '../models/Course.js';
import { ROLES } from '../models/User.js';
import { findCourseOr404 } from '../services/access.js';
import ApiError from '../utils/ApiError.js';
import { assertObjectId, buildPagination, escapeRegex, getPagination, sameId, sendSuccess } from '../utils/helpers.js';
import { COURSE_POPULATE, queryCourses } from './courseController.js';

// GET /api/admin/stats
export async function getStats(_req, res) {
  const [usersByRole, locked, coursesByStatus, enrollments, lessons, assignments, submissions, graded, categories, recentUsers, topCourses] =
    await Promise.all([
      User.aggregate([{ $group: { _id: '$role', n: { $sum: 1 } } }]),
      User.countDocuments({ isLocked: true }),
      Course.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
      Enrollment.countDocuments(),
      Lesson.countDocuments(),
      Assignment.countDocuments(),
      Submission.countDocuments(),
      Submission.countDocuments({ status: 'graded' }),
      Category.countDocuments(),
      User.find({}, 'name email role isLocked createdAt').sort({ createdAt: -1 }).limit(5).lean(),
      Enrollment.aggregate([
        { $group: { _id: '$course', n: { $sum: 1 } } },
        { $sort: { n: -1 } },
        { $limit: 5 },
        { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' } },
        { $unwind: '$course' },
        { $project: { _id: 0, courseId: '$_id', title: '$course.title', code: '$course.code', students: '$n' } },
      ]),
    ]);
  const roles = Object.fromEntries(ROLES.map((r) => [r, 0]));
  usersByRole.forEach((r) => (roles[r._id] = r.n));
  const statuses = Object.fromEntries(COURSE_STATUS.map((s) => [s, 0]));
  coursesByStatus.forEach((s) => (statuses[s._id] = s.n));
  sendSuccess(res, {
    users: { total: Object.values(roles).reduce((a, b) => a + b, 0), byRole: roles, locked },
    courses: { total: Object.values(statuses).reduce((a, b) => a + b, 0), byStatus: statuses },
    enrollments,
    lessons,
    assignments,
    submissions: { total: submissions, graded },
    categories,
    recentUsers,
    topCourses,
  });
}

// GET /api/admin/users?q=&role=&status=active|locked&page=&limit=
export async function listUsers(req, res) {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 10 });
  const filter = {};
  const q = String(req.query.q ?? '').trim();
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: rx }, { email: rx }];
  }
  if (ROLES.includes(req.query.role)) filter.role = req.query.role;
  if (req.query.status === 'locked') filter.isLocked = true;
  if (req.query.status === 'active') filter.isLocked = false;

  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
  ]);
  const ids = users.map((u) => u._id);
  const [teaching, learning] = await Promise.all([
    Course.aggregate([{ $match: { teacher: { $in: ids } } }, { $group: { _id: '$teacher', n: { $sum: 1 } } }]),
    Enrollment.aggregate([{ $match: { student: { $in: ids } } }, { $group: { _id: '$student', n: { $sum: 1 } } }]),
  ]);
  const t = new Map(teaching.map((r) => [String(r._id), r.n]));
  const l = new Map(learning.map((r) => [String(r._id), r.n]));
  const data = users.map(({ password, __v, ...u }) => ({
    ...u,
    courseCount: u.role === 'teacher' ? t.get(String(u._id)) || 0 : undefined,
    enrollmentCount: u.role === 'student' ? l.get(String(u._id)) || 0 : undefined,
  }));
  sendSuccess(res, data, { pagination: buildPagination(page, limit, total) });
}

async function findUserForAdmin(req) {
  assertObjectId(req.params.id, 'ID người dùng');
  const user = await User.findById(req.params.id);
  if (!user) throw ApiError.notFound('Không tìm thấy người dùng');
  if (sameId(user._id, req.user._id)) throw ApiError.badRequest('Bạn không thể tự khóa/mở khóa tài khoản của mình');
  if (user.role === 'admin') throw ApiError.forbidden('Không thể khóa tài khoản quản trị viên khác');
  return user;
}

// PATCH /api/admin/users/:id/lock — body { reason }
export async function lockUser(req, res) {
  const user = await findUserForAdmin(req);
  if (user.isLocked) throw ApiError.badRequest('Tài khoản này đang bị khóa');
  user.isLocked = true;
  user.lockedAt = new Date();
  user.lockedReason = typeof req.body.reason === 'string' && req.body.reason.trim() ? req.body.reason.trim() : undefined;
  await user.save({ validateModifiedOnly: true });
  sendSuccess(res, user, { message: `Đã khóa tài khoản ${user.email}` });
}

// PATCH /api/admin/users/:id/unlock
export async function unlockUser(req, res) {
  const user = await findUserForAdmin(req);
  if (!user.isLocked) throw ApiError.badRequest('Tài khoản này không bị khóa');
  user.isLocked = false;
  user.lockedAt = undefined;
  user.lockedReason = undefined;
  await user.save({ validateModifiedOnly: true });
  sendSuccess(res, user, { message: `Đã mở khóa tài khoản ${user.email}` });
}

// GET /api/admin/courses?q=&status=&category=&page= — mọi khóa học (mọi trạng thái)
export async function listAllCourses(req, res) {
  const base = COURSE_STATUS.includes(req.query.status) ? { status: req.query.status } : {};
  const { rows, pagination } = await queryCourses({ ...req.query, limit: req.query.limit || 10 }, base);
  sendSuccess(res, rows, { pagination });
}

// PATCH /api/admin/courses/:id/status — body { status: draft | open | closed }
export async function updateCourseStatus(req, res) {
  const course = await findCourseOr404(req.params.id);
  if (!COURSE_STATUS.includes(req.body.status)) throw ApiError.badRequest('Trạng thái phải là draft, open hoặc closed');
  course.status = req.body.status;
  await course.save();
  await course.populate(COURSE_POPULATE);
  sendSuccess(res, course, { message: 'Đã cập nhật trạng thái khóa học' });
}

// Khóa học: xem danh sách công khai, chi tiết; giảng viên CRUD khóa học của mình
import mongoose from 'mongoose';
import { Assignment, Category, Course, Enrollment, Lesson, Submission } from '../models/index.js';
import { COURSE_LEVELS } from '../models/Course.js';
import { removeStoredFile } from '../middleware/upload.js';
import { findCourseOr404, getCourseAccess, requireManage } from '../services/access.js';
import { deleteCourseCascade, deleteSubmissions } from '../services/cleanup.js';
import { withCourseStats } from '../services/stats.js';
import ApiError from '../utils/ApiError.js';
import {
  assertObjectId,
  buildPagination,
  escapeRegex,
  getPagination,
  isObjectId,
  parseStringArray,
  pick,
  sendSuccess,
  toBool,
} from '../utils/helpers.js';

const COURSE_FIELDS = ['title', 'code', 'summary', 'description', 'category', 'level', 'status', 'maxStudents', 'startDate', 'endDate'];
const SORTS = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, title: { title: 1 } };
export const COURSE_POPULATE = [
  { path: 'teacher', select: 'name email bio' },
  { path: 'category', select: 'name slug color' },
];

// Đọc dữ liệu khóa học từ form (JSON hoặc multipart/form-data)
async function readCourseInput(req, { isCreate }) {
  const data = pick(req.body, COURSE_FIELDS);
  for (const key of ['status', 'level']) if (data[key] === null) delete data[key];
  if (data.maxStudents === null) data.maxStudents = 0;
  const outcomes = parseStringArray(req.body.outcomes);
  if (outcomes) data.outcomes = outcomes;
  if (data.category !== undefined || isCreate) {
    if (!data.category) throw ApiError.badRequest('Vui lòng chọn danh mục', { category: 'Vui lòng chọn danh mục' });
    if (!isObjectId(data.category) || !(await Category.exists({ _id: data.category }))) {
      throw ApiError.badRequest('Danh mục không tồn tại', { category: 'Danh mục không tồn tại' });
    }
  }
  return data;
}

// Lọc + phân trang danh sách khóa học (dùng cho trang công khai và trang Admin)
export async function queryCourses(query, baseFilter) {
  const { page, limit, skip } = getPagination(query, { defaultLimit: 9 });
  const filter = { ...baseFilter };
  const q = String(query.q ?? '').trim();
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: rx }, { code: rx }, { summary: rx }];
  }
  if (query.category) {
    const cat = String(query.category);
    const found = isObjectId(cat) ? { _id: cat } : await Category.findOne({ slug: cat }, '_id').lean();
    filter.category = found ? new mongoose.Types.ObjectId(String(found._id)) : null;
  }
  if (COURSE_LEVELS.includes(query.level)) filter.level = query.level;
  if (query.teacher && isObjectId(query.teacher)) filter.teacher = new mongoose.Types.ObjectId(String(query.teacher));

  const sort = query.sort === 'popular' || SORTS[query.sort] ? query.sort : 'newest';
  const findRows =
    sort === 'popular'
      ? Course.aggregate([
          { $match: filter },
          { $lookup: { from: 'enrollments', localField: '_id', foreignField: 'course', as: 'enr', pipeline: [{ $project: { _id: 1 } }] } },
          { $addFields: { enrollCount: { $size: '$enr' } } },
          { $sort: { enrollCount: -1, createdAt: -1 } },
          { $skip: skip },
          { $limit: limit },
          { $project: { enr: 0, enrollCount: 0, description: 0, __v: 0 } },
        ])
      : Course.find(filter, '-description -__v').sort(SORTS[sort]).skip(skip).limit(limit).lean();

  const [total, rows] = await Promise.all([Course.countDocuments(filter), findRows]);
  await Course.populate(rows, COURSE_POPULATE);
  return { rows: await withCourseStats(rows), pagination: buildPagination(page, limit, total) };
}

// GET /api/courses — các khóa học đang mở (công khai)
export async function listCourses(req, res) {
  const { rows, pagination } = await queryCourses(req.query, { status: 'open' });
  let data = rows;
  if (req.user?.role === 'student' && rows.length) {
    const mine = await Enrollment.find({ student: req.user._id, course: { $in: rows.map((r) => r._id) } }, 'course progress').lean();
    const byCourse = new Map(mine.map((e) => [String(e.course), e]));
    data = rows.map((c) => ({
      ...c,
      isEnrolled: byCourse.has(String(c._id)),
      progress: byCourse.get(String(c._id))?.progress,
    }));
  }
  sendSuccess(res, data, { pagination });
}

// GET /api/courses/:id — chi tiết khóa học + đề cương bài học
export async function getCourse(req, res) {
  const course = await findCourseOr404(req.params.id, true);
  const access = await getCourseAccess(course, req.user);
  if (course.status !== 'open' && !access) throw ApiError.notFound('Khóa học không tồn tại hoặc chưa mở ghi danh');

  const [lessons, assignmentCount, studentCount] = await Promise.all([
    Lesson.find({ course: course._id }, 'title type duration order').sort({ order: 1, createdAt: 1 }).lean(),
    Assignment.countDocuments({ course: course._id }),
    Enrollment.countDocuments({ course: course._id }),
  ]);
  sendSuccess(res, {
    ...course.toJSON(),
    lessons,
    lessonCount: lessons.length,
    assignmentCount,
    studentCount,
    isFull: course.maxStudents > 0 && studentCount >= course.maxStudents,
    canManage: Boolean(access?.manage),
    isEnrolled: Boolean(access?.enrollment),
    enrollment: access?.enrollment ?? null,
  });
}

// GET /api/courses/teaching — khóa học do giảng viên đang đăng nhập phụ trách
export async function getTeachingCourses(req, res) {
  const courses = await Course.find({ teacher: req.user._id }, '-description')
    .populate('category', 'name slug color')
    .sort({ updatedAt: -1 })
    .lean();
  sendSuccess(res, await withCourseStats(courses, { pending: true }));
}

// POST /api/courses
export async function createCourse(req, res) {
  const data = await readCourseInput(req, { isCreate: true });
  if (req.file) data.thumbnail = `/uploads/${req.file.relativePath}`;
  const course = await Course.create({ ...data, teacher: req.user._id });
  await course.populate(COURSE_POPULATE);
  sendSuccess(res, course, { status: 201, message: 'Đã tạo khóa học' });
}

// PUT /api/courses/:id
export async function updateCourse(req, res) {
  const course = await findCourseOr404(req.params.id);
  requireManage(course, req.user);
  const data = await readCourseInput(req, { isCreate: false });
  const oldThumbnail = course.thumbnail;
  if (req.file) data.thumbnail = `/uploads/${req.file.relativePath}`;
  else if (toBool(req.body.removeThumbnail)) data.thumbnail = undefined;

  Object.assign(course, data);
  await course.save();
  if (oldThumbnail && oldThumbnail !== course.thumbnail) removeStoredFile(oldThumbnail);
  await course.populate(COURSE_POPULATE);
  sendSuccess(res, course, { message: 'Đã cập nhật khóa học' });
}

// DELETE /api/courses/:id — xóa kèm bài học, bài tập, bài nộp, ghi danh và tệp
export async function deleteCourse(req, res) {
  const course = await findCourseOr404(req.params.id);
  requireManage(course, req.user);
  await deleteCourseCascade(course);
  sendSuccess(res, { _id: course._id }, { message: 'Đã xóa khóa học và toàn bộ dữ liệu liên quan' });
}

// GET /api/courses/:id/students — danh sách sinh viên đã ghi danh + tiến độ, điểm trung bình (thang 10)
export async function getCourseStudents(req, res) {
  const course = await findCourseOr404(req.params.id);
  requireManage(course, req.user);
  const [enrollments, assignments, submissions] = await Promise.all([
    Enrollment.find({ course: course._id }).populate('student', 'name email phone isLocked').sort({ enrolledAt: 1 }).lean(),
    Assignment.find({ course: course._id }, 'maxScore').lean(),
    Submission.find({ course: course._id }, 'student assignment status score').lean(),
  ]);
  const maxScore = new Map(assignments.map((a) => [String(a._id), a.maxScore]));
  const byStudent = new Map();
  for (const s of submissions) {
    const row = byStudent.get(String(s.student)) || { submitted: 0, graded: 0, sum10: 0 };
    row.submitted += 1;
    if (s.status === 'graded' && typeof s.score === 'number') {
      row.graded += 1;
      row.sum10 += (s.score / (maxScore.get(String(s.assignment)) || 10)) * 10;
    }
    byStudent.set(String(s.student), row);
  }
  const students = enrollments
    .filter((e) => e.student)
    .map((e) => {
      const st = byStudent.get(String(e.student._id)) || { submitted: 0, graded: 0, sum10: 0 };
      return {
        _id: e._id,
        student: e.student,
        enrolledAt: e.enrolledAt,
        status: e.status,
        progress: e.progress,
        completedLessons: e.completedLessons.length,
        lastAccessedAt: e.lastAccessedAt,
        submitted: st.submitted,
        graded: st.graded,
        average: st.graded ? Math.round((st.sum10 / st.graded) * 100) / 100 : null,
      };
    });
  sendSuccess(res, {
    course: { _id: course._id, title: course.title, code: course.code },
    assignmentCount: assignments.length,
    students,
  });
}

// DELETE /api/courses/:id/students/:studentId — giảng viên xóa sinh viên khỏi lớp
export async function removeStudent(req, res) {
  const course = await findCourseOr404(req.params.id);
  requireManage(course, req.user);
  assertObjectId(req.params.studentId, 'ID sinh viên');
  const enrollment = await Enrollment.findOne({ course: course._id, student: req.params.studentId });
  if (!enrollment) throw ApiError.notFound('Sinh viên không có trong lớp này');
  await deleteSubmissions({ course: course._id, student: enrollment.student });
  await enrollment.deleteOne();
  sendSuccess(res, { _id: enrollment._id }, { message: 'Đã xóa sinh viên khỏi lớp' });
}

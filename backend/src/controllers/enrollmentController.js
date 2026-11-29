// Ghi danh khóa học và theo dõi tiến trình học tập của sinh viên
import { Assignment, Enrollment, Lesson, Submission } from '../models/index.js';
import { findCourseOr404 } from '../services/access.js';
import { deleteSubmissions } from '../services/cleanup.js';
import { applyProgress, courseLessonIds } from '../services/progress.js';
import { withCourseStats } from '../services/stats.js';
import ApiError from '../utils/ApiError.js';
import { assertObjectId, sendSuccess } from '../utils/helpers.js';

// POST /api/courses/:id/enroll
export async function enroll(req, res) {
  const course = await findCourseOr404(req.params.id);
  if (course.status !== 'open') throw ApiError.badRequest('Khóa học này hiện không mở ghi danh');
  if (await Enrollment.exists({ course: course._id, student: req.user._id })) {
    throw ApiError.conflict('Bạn đã ghi danh khóa học này rồi');
  }
  if (course.maxStudents > 0) {
    const count = await Enrollment.countDocuments({ course: course._id });
    if (count >= course.maxStudents) throw ApiError.badRequest('Khóa học đã đủ số lượng sinh viên');
  }
  const enrollment = await Enrollment.create({ course: course._id, student: req.user._id });
  sendSuccess(res, enrollment, { status: 201, message: `Ghi danh thành công khóa học "${course.title}"` });
}

// DELETE /api/courses/:id/enroll — sinh viên rời khóa học (xóa tiến độ và bài nộp)
export async function unenroll(req, res) {
  const course = await findCourseOr404(req.params.id);
  const enrollment = await Enrollment.findOne({ course: course._id, student: req.user._id });
  if (!enrollment) throw ApiError.notFound('Bạn chưa ghi danh khóa học này');
  await deleteSubmissions({ course: course._id, student: req.user._id });
  await enrollment.deleteOne();
  sendSuccess(res, { _id: enrollment._id }, { message: 'Đã hủy ghi danh khóa học' });
}

// GET /api/enrollments/me — các khóa học sinh viên đã ghi danh + tiến độ
export async function getMyEnrollments(req, res) {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate({
      path: 'course',
      select: '-description',
      populate: [
        { path: 'teacher', select: 'name' },
        { path: 'category', select: 'name slug color' },
      ],
    })
    .populate('lastLesson', 'title type')
    .sort({ lastAccessedAt: -1, enrolledAt: -1 })
    .lean();
  const valid = enrollments.filter((e) => e.course);
  const [courses, submitted] = await Promise.all([
    withCourseStats(valid.map((e) => e.course)),
    Submission.aggregate([
      { $match: { student: req.user._id } },
      { $group: { _id: '$course', n: { $sum: 1 }, graded: { $sum: { $cond: [{ $eq: ['$status', 'graded'] }, 1, 0] } } } },
    ]),
  ]);
  const subByCourse = new Map(submitted.map((s) => [String(s._id), s]));
  sendSuccess(
    res,
    valid.map((e, i) => ({
      ...e,
      course: courses[i],
      submittedCount: subByCourse.get(String(e.course._id))?.n || 0,
      gradedCount: subByCourse.get(String(e.course._id))?.graded || 0,
    })),
  );
}

async function loadLessonForStudent(req) {
  assertObjectId(req.params.id, 'ID bài học');
  const lesson = await Lesson.findById(req.params.id);
  if (!lesson) throw ApiError.notFound('Không tìm thấy bài học');
  const enrollment = await Enrollment.findOne({ course: lesson.course, student: req.user._id });
  if (!enrollment) throw ApiError.forbidden('Bạn cần ghi danh khóa học này để học bài');
  return { lesson, enrollment };
}

// POST /api/lessons/:id/complete — đánh dấu đã học xong bài
export async function markLessonComplete(req, res) {
  const { lesson, enrollment } = await loadLessonForStudent(req);
  if (!enrollment.completedLessons.some((id) => String(id) === String(lesson._id))) {
    enrollment.completedLessons.push(lesson._id);
  }
  enrollment.lastLesson = lesson._id;
  enrollment.lastAccessedAt = new Date();
  applyProgress(enrollment, await courseLessonIds(lesson.course));
  await enrollment.save();
  sendSuccess(res, enrollment, { message: 'Đã đánh dấu hoàn thành bài học' });
}

// DELETE /api/lessons/:id/complete — bỏ đánh dấu
export async function unmarkLessonComplete(req, res) {
  const { lesson, enrollment } = await loadLessonForStudent(req);
  enrollment.completedLessons = enrollment.completedLessons.filter((id) => String(id) !== String(lesson._id));
  applyProgress(enrollment, await courseLessonIds(lesson.course));
  await enrollment.save();
  sendSuccess(res, enrollment, { message: 'Đã bỏ đánh dấu hoàn thành' });
}

// GET /api/assignments/upcoming — bài tập chưa nộp của các khóa đã ghi danh, sắp xếp theo hạn nộp
export async function getUpcomingAssignments(req, res) {
  const enrollments = await Enrollment.find({ student: req.user._id }, 'course').lean();
  const courseIds = enrollments.map((e) => e.course);
  const [assignments, mine] = await Promise.all([
    Assignment.find({ course: { $in: courseIds } }, 'title dueDate maxScore allowLate course')
      .populate('course', 'title code')
      .sort({ dueDate: 1 })
      .lean(),
    Submission.find({ student: req.user._id }, 'assignment').lean(),
  ]);
  const done = new Set(mine.map((s) => String(s.assignment)));
  const now = Date.now();
  const pending = assignments
    .filter((a) => !done.has(String(a._id)))
    .map((a) => ({ ...a, isOverdue: new Date(a.dueDate).getTime() < now }))
    .filter((a) => !a.isOverdue || a.allowLate);
  sendSuccess(res, pending);
}

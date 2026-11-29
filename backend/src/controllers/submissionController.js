// Nộp bài (tệp hoặc văn bản), chấm điểm, xem điểm
import { Assignment, Course, Enrollment, Submission } from '../models/index.js';
import { fileInfo, removeStoredFile, sendStoredFile } from '../middleware/upload.js';
import { canManageCourse, findCourseOr404, requireManage, requireOwner } from '../services/access.js';
import ApiError from '../utils/ApiError.js';
import { assertObjectId, sameId, sendSuccess, toBool } from '../utils/helpers.js';
import { findAssignmentOr404 } from './assignmentController.js';

// POST /api/assignments/:id/submissions — nộp bài hoặc nộp lại (khi chưa được chấm)
export async function submitAssignment(req, res) {
  const assignment = await findAssignmentOr404(req.params.id);
  const enrolled = await Enrollment.exists({ course: assignment.course, student: req.user._id });
  if (!enrolled) throw ApiError.forbidden('Bạn cần ghi danh khóa học này để nộp bài');

  const now = new Date();
  const isLate = now > assignment.dueDate;
  if (isLate && !assignment.allowLate) throw ApiError.badRequest('Đã quá hạn nộp bài, bài tập này không nhận bài nộp trễ');

  const text = typeof req.body.textAnswer === 'string' ? req.body.textAnswer.trim() : '';
  let submission = await Submission.findOne({ assignment: assignment._id, student: req.user._id });
  if (submission?.status === 'graded') throw ApiError.badRequest('Bài đã được chấm điểm, không thể nộp lại');

  const removeFile = toBool(req.body.removeFile);
  const willHaveFile = Boolean(req.file) || (Boolean(submission?.file?.fileName) && !removeFile);
  if (assignment.submissionType === 'file' && !willHaveFile) throw ApiError.badRequest('Bài tập này yêu cầu nộp tệp');
  if (assignment.submissionType === 'text' && !text) throw ApiError.badRequest('Bài tập này yêu cầu nhập bài làm dạng văn bản');
  if (!text && !willHaveFile) throw ApiError.badRequest('Vui lòng tải tệp lên hoặc nhập bài làm');
  if (assignment.submissionType === 'text' && req.file) throw ApiError.badRequest('Bài tập này chỉ nhận bài làm dạng văn bản');

  const oldFile = submission?.file?.fileName;
  const isNew = !submission;
  if (!submission) submission = new Submission({ assignment: assignment._id, course: assignment.course, student: req.user._id });
  else submission.attempt += 1;

  submission.textAnswer = text || undefined;
  if (req.file) submission.file = fileInfo(req.file);
  else if (removeFile) submission.file = undefined;
  submission.submittedAt = now;
  submission.isLate = isLate;
  submission.status = 'submitted';
  await submission.save();
  if (oldFile && oldFile !== submission.file?.fileName) removeStoredFile(oldFile);

  sendSuccess(res, submission, {
    status: isNew ? 201 : 200,
    message: isNew ? (isLate ? 'Đã nộp bài (nộp trễ hạn)' : 'Nộp bài thành công') : 'Đã nộp lại bài',
  });
}

// GET /api/assignments/:id/submissions — giảng viên xem bài nộp của cả lớp (kể cả sinh viên chưa nộp)
export async function listSubmissions(req, res) {
  const assignment = await findAssignmentOr404(req.params.id);
  const course = await findCourseOr404(assignment.course);
  requireManage(course, req.user);
  const [enrollments, submissions] = await Promise.all([
    Enrollment.find({ course: course._id }, 'student enrolledAt').populate('student', 'name email').lean(),
    Submission.find({ assignment: assignment._id }).populate('student', 'name email').sort({ submittedAt: -1 }).lean(),
  ]);
  const byStudent = new Map(submissions.map((s) => [String(s.student?._id), s]));
  const rows = enrollments
    .filter((e) => e.student)
    .map((e) => ({ student: e.student, submission: byStudent.get(String(e.student._id)) || null }))
    .sort((a, b) => a.student.name.localeCompare(b.student.name, 'vi'));
  sendSuccess(res, {
    assignment: { ...assignment.toJSON(), course: { _id: course._id, title: course.title, code: course.code } },
    stats: {
      students: rows.length,
      submitted: submissions.length,
      graded: submissions.filter((s) => s.status === 'graded').length,
      late: submissions.filter((s) => s.isLate).length,
    },
    rows,
  });
}

// PUT /api/submissions/:id/grade — body { score, feedback }
export async function gradeSubmission(req, res) {
  assertObjectId(req.params.id, 'ID bài nộp');
  const submission = await Submission.findById(req.params.id);
  if (!submission) throw ApiError.notFound('Không tìm thấy bài nộp');
  const assignment = await Assignment.findById(submission.assignment);
  const course = await findCourseOr404(submission.course);
  requireOwner(course, req.user);

  const score = Number(req.body.score);
  if (req.body.score === undefined || req.body.score === '' || Number.isNaN(score)) throw ApiError.badRequest('Vui lòng nhập điểm');
  if (score < 0 || score > assignment.maxScore) throw ApiError.badRequest(`Điểm phải từ 0 đến ${assignment.maxScore}`);

  submission.score = Math.round(score * 100) / 100;
  submission.feedback = typeof req.body.feedback === 'string' ? req.body.feedback.trim() : submission.feedback;
  submission.status = 'graded';
  submission.gradedAt = new Date();
  submission.gradedBy = req.user._id;
  await submission.save();
  await submission.populate('student', 'name email');
  sendSuccess(res, submission, { message: 'Đã lưu điểm' });
}

// GET /api/submissions/me — bảng điểm của sinh viên, nhóm theo khóa học
export async function getMyGrades(req, res) {
  const enrollments = await Enrollment.find({ student: req.user._id }, 'course progress').populate('course', 'title code').lean();
  const courseIds = enrollments.filter((e) => e.course).map((e) => e.course._id);
  const [assignments, submissions] = await Promise.all([
    Assignment.find({ course: { $in: courseIds } }, 'title dueDate maxScore course allowLate').sort({ dueDate: 1 }).lean(),
    Submission.find({ student: req.user._id }, '-textAnswer').lean(),
  ]);
  const subByAssignment = new Map(submissions.map((s) => [String(s.assignment), s]));
  const now = Date.now();
  const groups = enrollments
    .filter((e) => e.course)
    .map((e) => {
      const items = assignments
        .filter((a) => sameId(a.course, e.course._id))
        .map((a) => ({ assignment: a, submission: subByAssignment.get(String(a._id)) || null, isOverdue: new Date(a.dueDate).getTime() < now }));
      const graded = items.filter((i) => i.submission?.status === 'graded');
      const average = graded.length
        ? Math.round((graded.reduce((sum, i) => sum + (i.submission.score / i.assignment.maxScore) * 10, 0) / graded.length) * 100) / 100
        : null;
      return { course: e.course, progress: e.progress, items, gradedCount: graded.length, average };
    });
  sendSuccess(res, groups);
}

// GET /api/submissions/pending — bài nộp chờ chấm của giảng viên (mới nhất trước)
export async function getPendingSubmissions(req, res) {
  const courses = await Course.find({ teacher: req.user._id }, '_id').lean();
  const list = await Submission.find({ course: { $in: courses.map((c) => c._id) }, status: 'submitted' }, '-textAnswer')
    .populate('student', 'name email')
    .populate('assignment', 'title maxScore dueDate')
    .populate('course', 'title code')
    .sort({ submittedAt: -1 })
    .limit(Math.min(50, Number(req.query.limit) || 10))
    .lean();
  sendSuccess(res, list);
}

// GET /api/submissions/:id/download — tệp bài nộp (sinh viên chủ bài, giảng viên phụ trách, admin)
export async function downloadSubmissionFile(req, res) {
  assertObjectId(req.params.id, 'ID bài nộp');
  const submission = await Submission.findById(req.params.id);
  if (!submission) throw ApiError.notFound('Không tìm thấy bài nộp');
  const course = await findCourseOr404(submission.course);
  if (!sameId(submission.student, req.user._id) && !canManageCourse(course, req.user)) {
    throw ApiError.forbidden('Bạn không có quyền tải bài nộp này');
  }
  sendStoredFile(res, submission.file, { inline: toBool(req.query.inline) });
}

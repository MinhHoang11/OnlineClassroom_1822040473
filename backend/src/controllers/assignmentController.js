// Bài tập của khóa học: giảng viên tạo/sửa/xóa, sinh viên xem và nộp bài
import { Assignment, Enrollment, Submission } from '../models/index.js';
import { fileInfo, removeStoredFile, sendStoredFile } from '../middleware/upload.js';
import { findCourseOr404, requireCourseAccess, requireManage, requireOwner } from '../services/access.js';
import { deleteAssignmentCascade } from '../services/cleanup.js';
import ApiError from '../utils/ApiError.js';
import { assertObjectId, pick, sendSuccess, toBool } from '../utils/helpers.js';

const ASSIGNMENT_FIELDS = ['title', 'description', 'dueDate', 'maxScore', 'submissionType'];

export async function findAssignmentOr404(id) {
  assertObjectId(id, 'ID bài tập');
  const assignment = await Assignment.findById(id);
  if (!assignment) throw ApiError.notFound('Không tìm thấy bài tập');
  return assignment;
}

function readAssignmentInput(body) {
  const data = pick(body, ASSIGNMENT_FIELDS);
  if (data.maxScore === null) delete data.maxScore;
  if (data.submissionType === null) delete data.submissionType;
  const allowLate = toBool(body.allowLate);
  if (allowLate !== undefined) data.allowLate = allowLate;
  return data;
}

// Thống kê nộp bài cho giảng viên
async function submissionCounts(assignmentIds) {
  const rows = await Submission.aggregate([
    { $match: { assignment: { $in: assignmentIds } } },
    { $group: { _id: '$assignment', submitted: { $sum: 1 }, graded: { $sum: { $cond: [{ $eq: ['$status', 'graded'] }, 1, 0] } } } },
  ]);
  return new Map(rows.map((r) => [String(r._id), r]));
}

// GET /api/courses/:id/assignments
export async function listAssignments(req, res) {
  const course = await findCourseOr404(req.params.id);
  const access = await requireCourseAccess(course, req.user);
  const assignments = await Assignment.find({ course: course._id }).sort({ dueDate: 1 }).lean();
  const ids = assignments.map((a) => a._id);

  if (access.manage) {
    const [counts, studentCount] = await Promise.all([submissionCounts(ids), Enrollment.countDocuments({ course: course._id })]);
    return sendSuccess(
      res,
      assignments.map((a) => ({
        ...a,
        studentCount,
        submittedCount: counts.get(String(a._id))?.submitted || 0,
        gradedCount: counts.get(String(a._id))?.graded || 0,
      })),
    );
  }
  const mine = await Submission.find({ assignment: { $in: ids }, student: req.user._id }, 'assignment status score isLate submittedAt').lean();
  const byAssignment = new Map(mine.map((s) => [String(s.assignment), s]));
  sendSuccess(res, assignments.map((a) => ({ ...a, mySubmission: byAssignment.get(String(a._id)) || null })));
}

// GET /api/assignments/:id — chi tiết; sinh viên nhận kèm bài nộp của mình
export async function getAssignment(req, res) {
  const assignment = await findAssignmentOr404(req.params.id);
  const course = await findCourseOr404(assignment.course, true);
  const access = await requireCourseAccess(course, req.user);
  const data = {
    ...assignment.toJSON(),
    course: { _id: course._id, title: course.title, code: course.code, teacher: course.teacher },
    isOverdue: assignment.dueDate < new Date(),
    canManage: access.manage,
  };
  if (access.manage) {
    const [counts, studentCount] = await Promise.all([
      submissionCounts([assignment._id]),
      Enrollment.countDocuments({ course: course._id }),
    ]);
    data.studentCount = studentCount;
    data.submittedCount = counts.get(String(assignment._id))?.submitted || 0;
    data.gradedCount = counts.get(String(assignment._id))?.graded || 0;
  } else {
    data.mySubmission = await Submission.findOne({ assignment: assignment._id, student: req.user._id }).lean();
  }
  sendSuccess(res, data);
}

// POST /api/courses/:id/assignments (multipart: trường "attachment" là tệp đề bài, tùy chọn)
export async function createAssignment(req, res) {
  const course = await findCourseOr404(req.params.id);
  requireOwner(course, req.user);
  const assignment = new Assignment({ ...readAssignmentInput(req.body), course: course._id, createdBy: req.user._id });
  if (req.file) assignment.attachment = fileInfo(req.file);
  await assignment.save();
  sendSuccess(res, assignment, { status: 201, message: 'Đã tạo bài tập' });
}

// PUT /api/assignments/:id
export async function updateAssignment(req, res) {
  const assignment = await findAssignmentOr404(req.params.id);
  const course = await findCourseOr404(assignment.course);
  requireManage(course, req.user);
  const oldFile = assignment.attachment?.fileName;
  Object.assign(assignment, readAssignmentInput(req.body));
  if (req.file) assignment.attachment = fileInfo(req.file);
  else if (toBool(req.body.removeAttachment)) assignment.attachment = undefined;
  await assignment.save();
  if (oldFile && oldFile !== assignment.attachment?.fileName) removeStoredFile(oldFile);
  sendSuccess(res, assignment, { message: 'Đã cập nhật bài tập' });
}

// DELETE /api/assignments/:id — xóa kèm toàn bộ bài nộp
export async function deleteAssignment(req, res) {
  const assignment = await findAssignmentOr404(req.params.id);
  const course = await findCourseOr404(assignment.course);
  requireManage(course, req.user);
  await deleteAssignmentCascade(assignment);
  sendSuccess(res, { _id: assignment._id }, { message: 'Đã xóa bài tập và các bài nộp' });
}

// GET /api/assignments/:id/attachment — tải tệp đề bài
export async function downloadAttachment(req, res) {
  const assignment = await findAssignmentOr404(req.params.id);
  const course = await findCourseOr404(assignment.course);
  await requireCourseAccess(course, req.user);
  sendStoredFile(res, assignment.attachment, { inline: toBool(req.query.inline) });
}

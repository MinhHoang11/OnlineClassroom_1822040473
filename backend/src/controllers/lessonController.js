// Bài học / tài liệu (PDF, link video, bài đọc) của từng khóa học
import { Enrollment, Lesson } from '../models/index.js';
import { LESSON_TYPES } from '../models/Lesson.js';
import { fileInfo, removeStoredFile, sendStoredFile } from '../middleware/upload.js';
import { findCourseOr404, requireCourseAccess, requireManage, requireOwner } from '../services/access.js';
import { recalcCourseProgress } from '../services/progress.js';
import ApiError from '../utils/ApiError.js';
import { assertObjectId, pick, sendSuccess, toBool } from '../utils/helpers.js';

const LESSON_FIELDS = ['title', 'type', 'description', 'content', 'videoUrl', 'duration', 'order'];

async function findLessonOr404(id) {
  assertObjectId(id, 'ID bài học');
  const lesson = await Lesson.findById(id);
  if (!lesson) throw ApiError.notFound('Không tìm thấy bài học');
  return lesson;
}

// Chỉ giữ dữ liệu đúng với loại tài liệu (đổi loại thì bỏ dữ liệu cũ)
function cleanByType(lesson) {
  if (lesson.type !== 'reading') lesson.content = undefined;
  if (lesson.type !== 'video') lesson.videoUrl = undefined;
}

// GET /api/courses/:id/lessons — danh sách bài học (không kèm nội dung bài đọc)
export async function listLessons(req, res) {
  const course = await findCourseOr404(req.params.id);
  const access = await requireCourseAccess(course, req.user);
  const lessons = await Lesson.find({ course: course._id }, '-content').sort({ order: 1, createdAt: 1 }).lean();
  const done = new Set((access.enrollment?.completedLessons || []).map(String));
  sendSuccess(
    res,
    lessons.map((l) => ({ ...l, ...(access.enrollment && { completed: done.has(String(l._id)) }) })),
  );
}

// GET /api/lessons/:id — nội dung bài học; với sinh viên ghi nhận "bài học gần nhất"
export async function getLesson(req, res) {
  const lesson = await findLessonOr404(req.params.id);
  const course = await findCourseOr404(lesson.course);
  const access = await requireCourseAccess(course, req.user);
  let completed;
  if (access.enrollment) {
    await Enrollment.updateOne({ _id: access.enrollment._id }, { lastLesson: lesson._id, lastAccessedAt: new Date() });
    completed = access.enrollment.completedLessons.some((id) => String(id) === String(lesson._id));
  }
  sendSuccess(res, { ...lesson.toJSON(), ...(completed !== undefined && { completed }) });
}

// POST /api/courses/:id/lessons — giảng viên thêm tài liệu (multipart: trường "file" cho PDF)
export async function createLesson(req, res) {
  const course = await findCourseOr404(req.params.id);
  requireOwner(course, req.user);
  const data = pick(req.body, LESSON_FIELDS);
  if (data.type && !LESSON_TYPES.includes(data.type)) throw ApiError.badRequest('Loại tài liệu phải là PDF, Video hoặc Bài đọc');
  if (data.order === undefined || data.order === null) {
    const last = await Lesson.findOne({ course: course._id }, 'order').sort({ order: -1 }).lean();
    data.order = last ? last.order + 1 : 1;
  }
  const lesson = new Lesson({ ...data, course: course._id });
  if (req.file && lesson.type === 'pdf') lesson.file = fileInfo(req.file);
  cleanByType(lesson);
  await lesson.save();
  if (req.file && lesson.type !== 'pdf') removeStoredFile(req.file.relativePath);
  await recalcCourseProgress(course._id);
  sendSuccess(res, lesson, { status: 201, message: 'Đã thêm tài liệu vào khóa học' });
}

// PUT /api/lessons/:id
export async function updateLesson(req, res) {
  const lesson = await findLessonOr404(req.params.id);
  const course = await findCourseOr404(lesson.course);
  requireManage(course, req.user);
  const oldFile = lesson.file?.fileName;
  Object.assign(lesson, pick(req.body, LESSON_FIELDS));
  if (lesson.type === 'pdf' && req.file) lesson.file = fileInfo(req.file);
  if (lesson.type !== 'pdf') lesson.file = undefined;
  cleanByType(lesson);
  await lesson.save();
  if (oldFile && oldFile !== lesson.file?.fileName) removeStoredFile(oldFile);
  if (req.file && lesson.type !== 'pdf') removeStoredFile(req.file.relativePath);
  sendSuccess(res, lesson, { message: 'Đã cập nhật tài liệu' });
}

// DELETE /api/lessons/:id
export async function deleteLesson(req, res) {
  const lesson = await findLessonOr404(req.params.id);
  const course = await findCourseOr404(lesson.course);
  requireManage(course, req.user);
  removeStoredFile(lesson.file?.fileName);
  await lesson.deleteOne();
  await Enrollment.updateMany({ course: course._id }, { $pull: { completedLessons: lesson._id } });
  await Enrollment.updateMany({ course: course._id, lastLesson: lesson._id }, { $unset: { lastLesson: 1 } });
  await recalcCourseProgress(course._id);
  sendSuccess(res, { _id: lesson._id }, { message: 'Đã xóa tài liệu' });
}

// PUT /api/courses/:id/lessons/reorder — body { lessonIds: [...] } theo thứ tự mới
export async function reorderLessons(req, res) {
  const course = await findCourseOr404(req.params.id);
  requireOwner(course, req.user);
  const ids = Array.isArray(req.body.lessonIds) ? req.body.lessonIds.map(String) : [];
  const lessons = await Lesson.find({ course: course._id }, '_id').lean();
  const own = new Set(lessons.map((l) => String(l._id)));
  if (ids.length !== own.size || !ids.every((id) => own.has(id))) {
    throw ApiError.badRequest('Danh sách bài học không khớp với khóa học');
  }
  await Lesson.bulkWrite(ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { order: i + 1 } } })));
  sendSuccess(res, ids, { message: 'Đã sắp xếp lại bài học' });
}

// GET /api/lessons/:id/download — tải tệp PDF (?inline=true để xem trực tiếp)
export async function downloadLessonFile(req, res) {
  const lesson = await findLessonOr404(req.params.id);
  const course = await findCourseOr404(lesson.course);
  await requireCourseAccess(course, req.user);
  sendStoredFile(res, lesson.file, { inline: toBool(req.query.inline) });
}

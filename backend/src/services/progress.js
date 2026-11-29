// Tính tiến trình học tập = số bài học đã hoàn thành / tổng số bài học của khóa
import { Enrollment, Lesson } from '../models/index.js';

export function applyProgress(enrollment, lessonIds) {
  const valid = new Set(lessonIds.map(String));
  enrollment.completedLessons = enrollment.completedLessons.filter((id) => valid.has(String(id)));
  const total = valid.size;
  const done = enrollment.completedLessons.length;
  enrollment.progress = total ? Math.round((done / total) * 100) : 0;
  const finished = total > 0 && done === total;
  if (finished && enrollment.status !== 'completed') enrollment.completedAt = new Date();
  if (!finished) enrollment.completedAt = undefined;
  enrollment.status = finished ? 'completed' : 'active';
  return enrollment;
}

export async function courseLessonIds(courseId) {
  const lessons = await Lesson.find({ course: courseId }, '_id').lean();
  return lessons.map((l) => l._id);
}

// Gọi lại khi giảng viên thêm/xóa bài học: cập nhật tiến trình của mọi sinh viên trong khóa
export async function recalcCourseProgress(courseId) {
  const lessonIds = await courseLessonIds(courseId);
  const enrollments = await Enrollment.find({ course: courseId });
  await Promise.all(enrollments.map((e) => applyProgress(e, lessonIds).save()));
}

// Đếm số sinh viên, bài học, bài tập của nhiều khóa học cùng lúc (aggregate theo course)
import { Assignment, Enrollment, Lesson, Submission } from '../models/index.js';

const toMap = (rows) => new Map(rows.map((r) => [String(r._id), r.n]));
const countBy = (Model, ids, extra = {}) =>
  Model.aggregate([{ $match: { course: { $in: ids }, ...extra } }, { $group: { _id: '$course', n: { $sum: 1 } } }]);

export async function courseStats(ids, { pending = false } = {}) {
  const [students, lessons, assignments, waiting] = await Promise.all([
    countBy(Enrollment, ids),
    countBy(Lesson, ids),
    countBy(Assignment, ids),
    pending ? countBy(Submission, ids, { status: 'submitted' }) : [],
  ]);
  const s = toMap(students);
  const l = toMap(lessons);
  const a = toMap(assignments);
  const w = toMap(waiting);
  return (id) => ({
    studentCount: s.get(String(id)) || 0,
    lessonCount: l.get(String(id)) || 0,
    assignmentCount: a.get(String(id)) || 0,
    ...(pending && { pendingCount: w.get(String(id)) || 0 }),
  });
}

// Gắn số liệu thống kê vào danh sách khóa học (đã .lean() hoặc toJSON)
export async function withCourseStats(courses, options) {
  const plain = courses.map((c) => (typeof c.toJSON === 'function' ? c.toJSON() : c));
  const stat = await courseStats(plain.map((c) => c._id), options);
  return plain.map((c) => ({ ...c, ...stat(c._id) }));
}

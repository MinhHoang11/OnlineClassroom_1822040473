// Xóa dữ liệu liên quan (và tệp trên đĩa) khi xóa khóa học / bài tập / sinh viên khỏi lớp
import { Assignment, Enrollment, Lesson, Submission } from '../models/index.js';
import { removeStoredFile } from '../middleware/upload.js';

export async function deleteSubmissions(filter) {
  const subs = await Submission.find(filter, 'file').lean();
  subs.forEach((s) => removeStoredFile(s.file?.fileName));
  await Submission.deleteMany(filter);
  return subs.length;
}

export async function deleteAssignmentCascade(assignment) {
  await deleteSubmissions({ assignment: assignment._id });
  removeStoredFile(assignment.attachment?.fileName);
  await assignment.deleteOne();
}

export async function deleteCourseCascade(course) {
  const [lessons, assignments] = await Promise.all([
    Lesson.find({ course: course._id }, 'file').lean(),
    Assignment.find({ course: course._id }, 'attachment').lean(),
  ]);
  lessons.forEach((l) => removeStoredFile(l.file?.fileName));
  assignments.forEach((a) => removeStoredFile(a.attachment?.fileName));
  await deleteSubmissions({ course: course._id });
  await Promise.all([
    Lesson.deleteMany({ course: course._id }),
    Assignment.deleteMany({ course: course._id }),
    Enrollment.deleteMany({ course: course._id }),
  ]);
  removeStoredFile(course.thumbnail);
  await course.deleteOne();
}

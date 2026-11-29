// Nạp dữ liệu mẫu:  npm run seed
// CẢNH BÁO: xóa toàn bộ dữ liệu hiện có trong CSDL (MONGO_URI) và thư mục uploads/ trước khi nạp.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import env from '../src/config/env.js';
import { connectDB } from '../src/config/db.js';
import { Assignment, Category, Course, Enrollment, Lesson, Submission, User } from '../src/models/index.js';
import { applyProgress } from '../src/services/progress.js';
import * as data from './data.js';

const SEED_DIR = path.dirname(fileURLToPath(import.meta.url));
const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.now();
const at = (days, hour) => {
  const d = new Date(NOW + days * DAY);
  if (hour !== undefined) d.setHours(hour, 0, 0, 0);
  return d;
};

// Chép tệp mẫu vào uploads/<thư mục> và trả về metadata giống khi tải lên qua API
function storeFile(sourceName, folder, originalName = sourceName) {
  const source = path.join(SEED_DIR, 'files', sourceName);
  const dir = path.join(env.UPLOAD_DIR, folder);
  fs.mkdirSync(dir, { recursive: true });
  const stored = `${NOW}-${crypto.randomBytes(6).toString('hex')}${path.extname(sourceName)}`;
  fs.copyFileSync(source, path.join(dir, stored));
  return { originalName, fileName: `${folder}/${stored}`, mimeType: 'application/pdf', size: fs.statSync(source).size };
}

// Đặt lại createdAt/updatedAt (Mongoose luôn ghi thời điểm hiện tại khi tạo)
async function backdate(Model, id, date, extra = {}) {
  await Model.collection.updateOne({ _id: id }, { $set: { createdAt: date, updatedAt: date, ...extra } });
}

async function main() {
  await connectDB();
  console.log(`Đang nạp dữ liệu mẫu vào "${mongoose.connection.name}"...`);

  await Promise.all([User, Category, Course, Lesson, Enrollment, Assignment, Submission].map((M) => M.deleteMany({})));
  for (const folder of ['materials', 'assignments', 'submissions', 'thumbnails']) {
    fs.rmSync(path.join(env.UPLOAD_DIR, folder), { recursive: true, force: true });
  }
  await Promise.all([User, Category, Course, Lesson, Enrollment, Assignment, Submission].map((M) => M.syncIndexes()));

  // Danh mục
  const cats = {};
  for (const c of data.categories) {
    cats[c.key] = await Category.create({ name: c.name, color: c.color, description: c.description });
    await backdate(Category, cats[c.key]._id, at(-160));
  }

  // Người dùng (mật khẩu được băm bằng bcrypt trong pre-save hook)
  const users = {};
  const admin = await User.create({ ...data.admin, password: data.PASSWORD, role: 'admin', lastLoginAt: at(-0.2) });
  await backdate(User, admin._id, at(-180));
  for (const t of data.teachers) {
    users[t.key] = await User.create({ name: t.name, email: t.email, phone: t.phone, bio: t.bio, password: data.PASSWORD, role: 'teacher', lastLoginAt: at(-0.1) });
    await backdate(User, users[t.key]._id, at(-170));
  }
  for (const s of data.students) {
    users[s.key] = await User.create({
      name: s.name, email: s.email, phone: s.phone, password: data.PASSWORD, role: 'student', lastLoginAt: at(s.locked ? -20 : -1),
      ...(s.locked && { isLocked: true, lockedReason: s.locked, lockedAt: at(-15) }),
    });
    await backdate(User, users[s.key]._id, at(s.joined));
  }

  // Khóa học, bài học, bài tập
  const courses = {};
  const lessonsOf = {};
  const assignmentsOf = {};
  for (const c of data.courses) {
    const course = await Course.create({
      title: c.title, code: c.code, summary: c.summary, description: c.description, outcomes: c.outcomes,
      category: cats[c.category]._id, teacher: users[c.teacher]._id, level: c.level, status: c.status,
      maxStudents: c.maxStudents, startDate: at(c.start, 0), endDate: at(c.end, 0),
    });
    await backdate(Course, course._id, at(c.created), { updatedAt: at(Math.max(c.created, -3)) });
    courses[c.key] = course;

    lessonsOf[c.key] = [];
    for (const [i, l] of c.lessons.entries()) {
      const lesson = await Lesson.create({
        course: course._id, title: l.title, type: l.type, description: l.description, duration: l.duration, order: i + 1,
        ...(l.type === 'video' && { videoUrl: l.videoUrl }),
        ...(l.type === 'reading' && { content: fs.readFileSync(path.join(SEED_DIR, 'content', l.content), 'utf8') }),
        ...(l.type === 'pdf' && { file: storeFile(l.file, 'materials', l.name) }),
      });
      await backdate(Lesson, lesson._id, at(c.created + 2 + i * 3));
      lessonsOf[c.key].push(lesson);
    }

    assignmentsOf[c.key] = {};
    for (const a of c.assignments) {
      const assignment = await Assignment.create({
        course: course._id, title: a.title, description: a.description, dueDate: at(a.due, 23), maxScore: a.maxScore,
        submissionType: a.submissionType, allowLate: a.allowLate, createdBy: users[c.teacher]._id,
        ...(a.attachment && { attachment: storeFile(a.attachment, 'assignments', a.attachmentName) }),
      });
      await backdate(Assignment, assignment._id, at(a.created));
      assignmentsOf[c.key][a.key] = assignment;
    }
  }

  // Ghi danh + tiến trình
  for (const e of data.enrollments) {
    const lessons = lessonsOf[e.course];
    const enrollment = new Enrollment({
      student: users[e.student]._id, course: courses[e.course]._id, enrolledAt: at(e.joined),
      completedLessons: lessons.slice(0, e.done).map((l) => l._id),
      lastLesson: lessons[Math.min(e.done, lessons.length - 1)]?._id, lastAccessedAt: at(e.last),
    });
    applyProgress(enrollment, lessons.map((l) => l._id));
    if (enrollment.completedAt) enrollment.completedAt = at(e.last);
    await enrollment.save();
    await backdate(Enrollment, enrollment._id, at(e.joined), { updatedAt: at(e.last) });
  }

  // Bài nộp và điểm
  for (const s of data.submissions) {
    const assignment = assignmentsOf[s.course][s.assignment];
    const submittedAt = at(s.at);
    const submission = await Submission.create({
      assignment: assignment._id, course: courses[s.course]._id, student: users[s.student]._id,
      textAnswer: s.text, submittedAt, isLate: submittedAt > assignment.dueDate,
      ...(s.file && { file: storeFile(s.file, 'submissions', s.name) }),
      ...(s.score !== undefined && {
        status: 'graded', score: s.score, feedback: s.feedback, gradedAt: at(s.graded), gradedBy: courses[s.course].teacher,
      }),
    });
    await backdate(Submission, submission._id, submittedAt, { updatedAt: s.score !== undefined ? at(s.graded) : submittedAt });
  }

  const counts = await Promise.all(
    [User, Category, Course, Lesson, Enrollment, Assignment, Submission].map(async (M) => `${M.collection.name}: ${await M.countDocuments()}`),
  );
  console.log(`Xong! ${counts.join(', ')}`);
  console.log(`Tài khoản demo (mật khẩu ${data.PASSWORD}): admin@example.com | giangvien@example.com | sinhvien@example.com`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('Seed thất bại:', err);
  await mongoose.disconnect();
  process.exit(1);
});

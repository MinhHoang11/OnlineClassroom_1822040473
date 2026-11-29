// Kiểm thử API theo luồng nghiệp vụ: Admin / Giảng viên / Sinh viên
//   npm test   (cần MongoDB đang chạy; dùng CSDL riêng online_classroom_test)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import request from 'supertest';
import { PDF_BYTES, app, closeTestDb, env, openTestDb } from './setup.js';

const { default: User } = await import('../src/models/User.js');

const api = () => request(app);
const auth = (token) => ({ Authorization: `Bearer ${token}` });
const ctx = {};
const day = 24 * 60 * 60 * 1000;

before(openTestDb);
after(closeTestDb);

describe('1. Xác thực (JWT)', () => {
  test('health check', async () => {
    const res = await api().get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  test('đăng ký sinh viên, giảng viên; không trả mật khẩu', async () => {
    let res = await api().post('/api/auth/register').send({ name: 'Sinh Viên A', email: 'SVA@Example.com', password: '123456' });
    assert.equal(res.status, 201);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.role, 'student');
    assert.equal(res.body.data.user.email, 'sva@example.com');
    assert.equal(res.body.data.user.password, undefined);
    ctx.studentToken = res.body.data.token;
    ctx.studentId = res.body.data.user._id;

    res = await api().post('/api/auth/register').send({ name: 'Sinh Viên B', email: 'svb@example.com', password: '123456', role: 'student' });
    ctx.student2Token = res.body.data.token;

    res = await api().post('/api/auth/register').send({ name: 'Giảng Viên A', email: 'gva@example.com', password: '123456', role: 'teacher' });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.user.role, 'teacher');
    ctx.teacherToken = res.body.data.token;

    res = await api().post('/api/auth/register').send({ name: 'Giảng Viên B', email: 'gvb@example.com', password: '123456', role: 'teacher' });
    ctx.teacher2Token = res.body.data.token;
  });

  test('đăng ký sai dữ liệu bị từ chối', async () => {
    let res = await api().post('/api/auth/register').send({ name: 'Trùng', email: 'sva@example.com', password: '123456' });
    assert.equal(res.status, 409);
    res = await api().post('/api/auth/register').send({ name: 'Hacker', email: 'h@example.com', password: '123456', role: 'admin' });
    assert.equal(res.status, 400);
    res = await api().post('/api/auth/register').send({ name: 'Ngắn', email: 'n@example.com', password: '123' });
    assert.equal(res.status, 400);
    assert.match(res.body.errors.password, /ít nhất 6/);
    res = await api().post('/api/auth/register').send({ name: 'Email sai', email: 'khong-phai-email', password: '123456' });
    assert.equal(res.status, 400);
  });

  test('đăng nhập và lấy thông tin bằng token', async () => {
    let res = await api().post('/api/auth/login').send({ email: 'sva@example.com', password: 'sai-mat-khau' });
    assert.equal(res.status, 401);
    res = await api().post('/api/auth/login').send({ email: { $gt: '' }, password: '123456' });
    assert.equal(res.status, 401, 'không bị NoSQL injection');
    res = await api().post('/api/auth/login').send({ email: 'sva@example.com', password: '123456' });
    assert.equal(res.status, 200);
    assert.ok(res.body.data.token);

    assert.equal((await api().get('/api/auth/me')).status, 401);
    assert.equal((await api().get('/api/auth/me').set(auth('abc.def.ghi'))).status, 401);
    res = await api().get('/api/auth/me').set(auth(ctx.studentToken));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.name, 'Sinh Viên A');
  });

  test('admin đăng nhập (tài khoản tạo sẵn)', async () => {
    await User.create({ name: 'Quản Trị', email: 'admin@example.com', password: '123456', role: 'admin' });
    const res = await api().post('/api/auth/login').send({ email: 'admin@example.com', password: '123456' });
    assert.equal(res.status, 200);
    ctx.adminToken = res.body.data.token;
    ctx.adminId = res.body.data.user._id;
  });
});

describe('2. Danh mục và khóa học', () => {
  test('chỉ admin được tạo danh mục', async () => {
    let res = await api().post('/api/categories').set(auth(ctx.studentToken)).send({ name: 'Lập trình Web' });
    assert.equal(res.status, 403);
    res = await api().post('/api/categories').set(auth(ctx.adminToken)).send({ name: 'Lập trình Web', color: '#2563eb' });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.slug, 'lap-trinh-web');
    ctx.categoryId = res.body.data._id;
    res = await api().post('/api/categories').set(auth(ctx.adminToken)).send({ name: 'Lập trình Web' });
    assert.equal(res.status, 409);
  });

  test('giảng viên tạo khóa học, sinh viên không được tạo', async () => {
    const body = { title: 'Lập trình MERN Stack', code: 'web301', description: 'Xây dựng ứng dụng web với MongoDB, Express, React, Node.js', category: ctx.categoryId, outcomes: ['REST API', 'React Hooks'] };
    let res = await api().post('/api/courses').set(auth(ctx.studentToken)).send(body);
    assert.equal(res.status, 403);
    res = await api().post('/api/courses').set(auth(ctx.teacherToken)).send({ ...body, title: '' });
    assert.equal(res.status, 400);
    res = await api().post('/api/courses').set(auth(ctx.teacherToken)).send(body);
    assert.equal(res.status, 201);
    assert.equal(res.body.data.status, 'draft');
    assert.equal(res.body.data.code, 'WEB301');
    assert.ok(res.body.data.summary, 'tự sinh mô tả ngắn');
    ctx.courseId = res.body.data._id;
  });

  test('khóa học nháp không hiện ở trang công khai; mở rồi mới hiện', async () => {
    let res = await api().get('/api/courses');
    assert.equal(res.body.data.length, 0);
    assert.equal((await api().get(`/api/courses/${ctx.courseId}`)).status, 404);

    res = await api().put(`/api/courses/${ctx.courseId}`).set(auth(ctx.teacher2Token)).send({ status: 'open' });
    assert.equal(res.status, 403, 'giảng viên khác không được sửa');
    res = await api().put(`/api/courses/${ctx.courseId}`).set(auth(ctx.teacherToken)).send({ status: 'open', maxStudents: 2 });
    assert.equal(res.status, 200);

    res = await api().get('/api/courses?q=mern');
    assert.equal(res.body.data.length, 1);
    assert.equal(res.body.pagination.total, 1);
    res = await api().get('/api/courses?category=lap-trinh-web');
    assert.equal(res.body.data.length, 1);
  });

  test('ID sai định dạng và đường dẫn không tồn tại', async () => {
    assert.equal((await api().get('/api/courses/123')).status, 400);
    assert.equal((await api().get('/api/courses/64b7f0000000000000000000')).status, 404);
    assert.equal((await api().get('/api/khong-co')).status, 404);
  });
});

describe('3. Tài liệu (PDF, video, bài đọc)', () => {
  test('giảng viên thêm 3 loại tài liệu', async () => {
    let res = await api().post(`/api/courses/${ctx.courseId}/lessons`).set(auth(ctx.teacherToken))
      .send({ title: 'Giới thiệu MERN', type: 'video', videoUrl: 'https://www.youtube.com/watch?v=abc' });
    assert.equal(res.status, 201);
    ctx.lessonVideo = res.body.data._id;

    res = await api().post(`/api/courses/${ctx.courseId}/lessons`).set(auth(ctx.teacherToken))
      .send({ title: 'Cấu trúc thư mục', type: 'reading', content: 'Nội dung bài đọc...' });
    assert.equal(res.status, 201);
    ctx.lessonReading = res.body.data._id;

    res = await api().post(`/api/courses/${ctx.courseId}/lessons`).set(auth(ctx.teacherToken))
      .field('title', 'Slide bài giảng').field('type', 'pdf')
      .attach('file', PDF_BYTES, 'Bài giảng 1.pdf');
    assert.equal(res.status, 201);
    assert.equal(res.body.data.file.originalName, 'Bài giảng 1.pdf', 'giữ đúng tên tệp tiếng Việt');
    assert.equal(res.body.data.order, 3);
    ctx.lessonPdf = res.body.data._id;
    ctx.pdfPath = path.join(env.UPLOAD_DIR, res.body.data.file.fileName);
    assert.ok(fs.existsSync(ctx.pdfPath));
  });

  test('dữ liệu tài liệu không hợp lệ', async () => {
    let res = await api().post(`/api/courses/${ctx.courseId}/lessons`).set(auth(ctx.teacherToken))
      .field('title', 'PDF giả').field('type', 'pdf').attach('file', Buffer.from('khong phai pdf'), 'gia.pdf');
    assert.equal(res.status, 400);
    res = await api().post(`/api/courses/${ctx.courseId}/lessons`).set(auth(ctx.teacherToken))
      .field('title', 'Sai đuôi').field('type', 'pdf').attach('file', Buffer.from('MZ'), 'virus.exe');
    assert.equal(res.status, 400);
    res = await api().post(`/api/courses/${ctx.courseId}/lessons`).set(auth(ctx.teacherToken))
      .send({ title: 'Video lỗi', type: 'video', videoUrl: 'abc' });
    assert.equal(res.status, 400);
    res = await api().post(`/api/courses/${ctx.courseId}/lessons`).set(auth(ctx.teacher2Token))
      .send({ title: 'Không phải lớp mình', type: 'reading', content: 'x' });
    assert.equal(res.status, 403);
    const files = fs.readdirSync(path.join(env.UPLOAD_DIR, 'materials'));
    assert.equal(files.length, 1, 'tệp của yêu cầu lỗi đã bị xóa');
  });
});

describe('4. Ghi danh và tiến trình học tập', () => {
  test('chưa ghi danh thì không xem được nội dung', async () => {
    const res = await api().get(`/api/courses/${ctx.courseId}/lessons`).set(auth(ctx.studentToken));
    assert.equal(res.status, 403);
  });

  test('ghi danh, không ghi danh trùng, giới hạn sĩ số', async () => {
    let res = await api().post(`/api/courses/${ctx.courseId}/enroll`).set(auth(ctx.studentToken));
    assert.equal(res.status, 201);
    res = await api().post(`/api/courses/${ctx.courseId}/enroll`).set(auth(ctx.studentToken));
    assert.equal(res.status, 409);
    res = await api().post(`/api/courses/${ctx.courseId}/enroll`).set(auth(ctx.teacherToken));
    assert.equal(res.status, 403, 'giảng viên không ghi danh');
    res = await api().post(`/api/courses/${ctx.courseId}/enroll`).set(auth(ctx.student2Token));
    assert.equal(res.status, 201);
    const extra = await api().post('/api/auth/register').send({ name: 'Sinh Viên C', email: 'svc@example.com', password: '123456' });
    res = await api().post(`/api/courses/${ctx.courseId}/enroll`).set(auth(extra.body.data.token));
    assert.equal(res.status, 400, 'lớp đã đủ 2 sinh viên');

    res = await api().get(`/api/courses/${ctx.courseId}`).set(auth(ctx.studentToken));
    assert.equal(res.body.data.isEnrolled, true);
    assert.equal(res.body.data.studentCount, 2);
    assert.equal(res.body.data.isFull, true);
  });

  test('xem bài học, tải tài liệu PDF', async () => {
    let res = await api().get(`/api/courses/${ctx.courseId}/lessons`).set(auth(ctx.studentToken));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 3);
    res = await api().get(`/api/lessons/${ctx.lessonReading}`).set(auth(ctx.studentToken));
    assert.equal(res.body.data.content, 'Nội dung bài đọc...');
    res = await api().get(`/api/lessons/${ctx.lessonPdf}/download`).set(auth(ctx.studentToken)).buffer(true);
    assert.equal(res.status, 200);
    assert.match(res.headers['content-disposition'], /attachment/);
    assert.match(res.headers['content-disposition'], /B%C3%A0i%20gi%E1%BA%A3ng%201\.pdf/);
    assert.equal((await api().get(`/api/lessons/${ctx.lessonPdf}/download`)).status, 401);
  });

  test('đánh dấu hoàn thành bài học -> tiến độ %', async () => {
    let res = await api().post(`/api/lessons/${ctx.lessonVideo}/complete`).set(auth(ctx.studentToken));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.progress, 33);
    await api().post(`/api/lessons/${ctx.lessonReading}/complete`).set(auth(ctx.studentToken));
    res = await api().post(`/api/lessons/${ctx.lessonPdf}/complete`).set(auth(ctx.studentToken));
    assert.equal(res.body.data.progress, 100);
    assert.equal(res.body.data.status, 'completed');
    res = await api().delete(`/api/lessons/${ctx.lessonPdf}/complete`).set(auth(ctx.studentToken));
    assert.equal(res.body.data.progress, 67);
    assert.equal(res.body.data.status, 'active');

    res = await api().get('/api/enrollments/me').set(auth(ctx.studentToken));
    assert.equal(res.body.data.length, 1);
    assert.equal(res.body.data[0].progress, 67);
    assert.equal(res.body.data[0].course.lessonCount, 3);
  });

  test('giảng viên xem danh sách sinh viên của lớp', async () => {
    let res = await api().get(`/api/courses/${ctx.courseId}/students`).set(auth(ctx.teacherToken));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.students.length, 2);
    res = await api().get(`/api/courses/${ctx.courseId}/students`).set(auth(ctx.teacher2Token));
    assert.equal(res.status, 403);
  });
});

describe('5. Bài tập, nộp bài và chấm điểm', () => {
  test('giảng viên tạo bài tập', async () => {
    let res = await api().post(`/api/courses/${ctx.courseId}/assignments`).set(auth(ctx.teacherToken))
      .field('title', 'Bài tập 1: REST API').field('description', 'Xây dựng API CRUD')
      .field('dueDate', new Date(Date.now() + 7 * day).toISOString()).field('maxScore', '10')
      .attach('attachment', PDF_BYTES, 'De-bai-1.pdf');
    assert.equal(res.status, 201);
    assert.equal(res.body.data.attachment.originalName, 'De-bai-1.pdf');
    ctx.assignmentId = res.body.data._id;

    res = await api().post(`/api/courses/${ctx.courseId}/assignments`).set(auth(ctx.teacherToken))
      .send({ title: 'Bài tập quá hạn', description: 'Không nhận nộp trễ', dueDate: new Date(Date.now() - day), allowLate: false });
    ctx.closedAssignment = res.body.data._id;
    res = await api().post(`/api/courses/${ctx.courseId}/assignments`).set(auth(ctx.teacherToken))
      .send({ title: 'Bài tập cho nộp trễ', description: 'Nhận nộp trễ', dueDate: new Date(Date.now() - day), submissionType: 'text' });
    ctx.lateAssignment = res.body.data._id;
    res = await api().post(`/api/courses/${ctx.courseId}/assignments`).set(auth(ctx.teacherToken)).send({ title: 'Thiếu hạn nộp', description: 'x' });
    assert.equal(res.status, 400);
  });

  test('sinh viên nộp bài văn bản rồi nộp lại kèm tệp', async () => {
    let res = await api().post(`/api/assignments/${ctx.assignmentId}/submissions`).set(auth(ctx.studentToken)).send({});
    assert.equal(res.status, 400, 'phải có tệp hoặc văn bản');
    res = await api().post(`/api/assignments/${ctx.assignmentId}/submissions`).set(auth(ctx.studentToken)).send({ textAnswer: 'Link GitHub: ...' });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.isLate, false);
    res = await api().post(`/api/assignments/${ctx.assignmentId}/submissions`).set(auth(ctx.studentToken))
      .field('textAnswer', 'Bản cập nhật').attach('file', Buffer.from('PK'), 'BaiLam.zip');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.attempt, 2);
    ctx.submissionId = res.body.data._id;

    res = await api().post(`/api/assignments/${ctx.assignmentId}/submissions`).set(auth(ctx.teacherToken)).send({ textAnswer: 'x' });
    assert.equal(res.status, 403);
  });

  test('hạn nộp và nộp trễ', async () => {
    let res = await api().post(`/api/assignments/${ctx.closedAssignment}/submissions`).set(auth(ctx.studentToken)).send({ textAnswer: 'trễ' });
    assert.equal(res.status, 400);
    res = await api().post(`/api/assignments/${ctx.lateAssignment}/submissions`).set(auth(ctx.studentToken))
      .field('textAnswer', 'trễ').attach('file', Buffer.from('x'), 'a.txt');
    assert.equal(res.status, 400, 'bài chỉ nhận văn bản');
    res = await api().post(`/api/assignments/${ctx.lateAssignment}/submissions`).set(auth(ctx.studentToken)).send({ textAnswer: 'trễ' });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.isLate, true);
  });

  test('giảng viên xem bài nộp và chấm điểm', async () => {
    let res = await api().get(`/api/assignments/${ctx.assignmentId}/submissions`).set(auth(ctx.teacherToken));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.stats.students, 2);
    assert.equal(res.body.data.stats.submitted, 1);
    assert.equal(res.body.data.rows.filter((r) => !r.submission).length, 1, 'có 1 sinh viên chưa nộp');

    res = await api().get(`/api/submissions/${ctx.submissionId}/download`).set(auth(ctx.teacherToken));
    assert.equal(res.status, 200);
    res = await api().get(`/api/submissions/${ctx.submissionId}/download`).set(auth(ctx.student2Token));
    assert.equal(res.status, 403, 'sinh viên khác không tải được bài nộp');

    res = await api().put(`/api/submissions/${ctx.submissionId}/grade`).set(auth(ctx.teacherToken)).send({ score: 11 });
    assert.equal(res.status, 400);
    res = await api().put(`/api/submissions/${ctx.submissionId}/grade`).set(auth(ctx.teacher2Token)).send({ score: 5 });
    assert.equal(res.status, 403);
    res = await api().put(`/api/submissions/${ctx.submissionId}/grade`).set(auth(ctx.teacherToken)).send({ score: 8.5, feedback: 'Tốt' });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'graded');

    res = await api().post(`/api/assignments/${ctx.assignmentId}/submissions`).set(auth(ctx.studentToken)).send({ textAnswer: 'nộp lại' });
    assert.equal(res.status, 400, 'đã chấm thì không nộp lại');
  });

  test('sinh viên xem điểm của mình', async () => {
    let res = await api().get('/api/submissions/me').set(auth(ctx.studentToken));
    assert.equal(res.status, 200);
    const group = res.body.data[0];
    assert.equal(group.items.length, 3);
    assert.equal(group.average, 8.5);
    const graded = group.items.find((i) => i.assignment._id === ctx.assignmentId);
    assert.equal(graded.submission.score, 8.5);
    assert.equal(graded.submission.feedback, 'Tốt');

    res = await api().get(`/api/courses/${ctx.courseId}/assignments`).set(auth(ctx.student2Token));
    assert.equal(res.body.data.length, 3);
    assert.equal(res.body.data[0].mySubmission, null);
    res = await api().get('/api/assignments/upcoming').set(auth(ctx.student2Token));
    assert.equal(res.body.data.length, 2, 'bài quá hạn không nhận nộp trễ thì không còn trong danh sách');
  });
});

describe('6. Quản trị', () => {
  test('khóa tài khoản: token cũ và đăng nhập đều bị chặn', async () => {
    let res = await api().patch(`/api/admin/users/${ctx.studentId}/lock`).set(auth(ctx.teacherToken)).send({});
    assert.equal(res.status, 403);
    res = await api().patch(`/api/admin/users/${ctx.studentId}/lock`).set(auth(ctx.adminToken)).send({ reason: 'Vi phạm quy định' });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.isLocked, true);

    res = await api().get('/api/auth/me').set(auth(ctx.studentToken));
    assert.equal(res.status, 403);
    assert.equal(res.body.code, 'ACCOUNT_LOCKED');
    res = await api().post('/api/auth/login').send({ email: 'sva@example.com', password: '123456' });
    assert.equal(res.status, 403);

    res = await api().patch(`/api/admin/users/${ctx.studentId}/unlock`).set(auth(ctx.adminToken));
    assert.equal(res.status, 200);
    res = await api().post('/api/auth/login').send({ email: 'sva@example.com', password: '123456' });
    assert.equal(res.status, 200);
  });

  test('không tự khóa mình', async () => {
    const res = await api().patch(`/api/admin/users/${ctx.adminId}/lock`).set(auth(ctx.adminToken));
    assert.equal(res.status, 400);
  });

  test('thống kê, danh sách người dùng, khóa học toàn hệ thống', async () => {
    let res = await api().get('/api/admin/stats').set(auth(ctx.adminToken));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.users.byRole.student, 3);
    assert.equal(res.body.data.users.byRole.teacher, 2);
    assert.equal(res.body.data.courses.total, 1);
    res = await api().get('/api/admin/users?role=teacher').set(auth(ctx.adminToken));
    assert.equal(res.body.data.length, 2);
    assert.equal(res.body.data.find((u) => u.email === 'gva@example.com').courseCount, 1);
    res = await api().patch(`/api/admin/courses/${ctx.courseId}/status`).set(auth(ctx.adminToken)).send({ status: 'closed' });
    assert.equal(res.status, 200);
    res = await api().get('/api/admin/courses?status=closed').set(auth(ctx.adminToken));
    assert.equal(res.body.data.length, 1);
  });

  test('không xóa danh mục đang có khóa học', async () => {
    const res = await api().delete(`/api/categories/${ctx.categoryId}`).set(auth(ctx.adminToken));
    assert.equal(res.status, 409);
  });

  test('xóa khóa học kéo theo dữ liệu liên quan và tệp', async () => {
    const res = await api().delete(`/api/courses/${ctx.courseId}`).set(auth(ctx.teacherToken));
    assert.equal(res.status, 200);
    assert.equal(fs.existsSync(ctx.pdfPath), false);
    const stats = await api().get('/api/admin/stats').set(auth(ctx.adminToken));
    assert.equal(stats.body.data.enrollments, 0);
    assert.equal(stats.body.data.lessons, 0);
    assert.equal(stats.body.data.assignments, 0);
    assert.equal(stats.body.data.submissions.total, 0);
  });
});

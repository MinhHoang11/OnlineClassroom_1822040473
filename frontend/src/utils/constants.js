export const APP_NAME = 'EduNova';

export const ROLE_LABELS = { admin: 'Quản trị viên', teacher: 'Giảng viên', student: 'Sinh viên' };
export const HOME_BY_ROLE = { admin: '/admin', teacher: '/teacher', student: '/student' };

export const LEVEL_LABELS = { beginner: 'Cơ bản', intermediate: 'Trung cấp', advanced: 'Nâng cao' };
export const STATUS_LABELS = { draft: 'Bản nháp', open: 'Đang mở', closed: 'Đã đóng' };
export const LESSON_TYPE_LABELS = { pdf: 'Tài liệu PDF', video: 'Video bài giảng', reading: 'Bài đọc' };
export const SUBMISSION_TYPE_LABELS = { file: 'Nộp tệp', text: 'Nhập văn bản', both: 'Tệp hoặc văn bản' };

export const DEMO_ACCOUNTS = [
  { role: 'student', label: 'Sinh viên', email: 'sinhvien@example.com', password: '123456' },
  { role: 'teacher', label: 'Giảng viên', email: 'giangvien@example.com', password: '123456' },
  { role: 'admin', label: 'Quản trị', email: 'admin@example.com', password: '123456' },
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'popular', label: 'Nhiều học viên nhất' },
  { value: 'title', label: 'Tên A → Z' },
];

export const PALETTE = ['#4f46e5', '#7c3aed', '#db2777', '#e11d48', '#ea580c', '#ca8a04', '#059669', '#0891b2', '#2563eb', '#475569'];

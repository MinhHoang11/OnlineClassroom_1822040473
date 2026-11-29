// Các hàm gọi RESTful API (mỗi hàm trả về body JSON: { success, data, message, pagination })
import client from './client';

const unwrap = (promise) => promise.then((res) => res.data);

// Chuyển object thành FormData (dùng khi có tệp tải lên); mảng gửi dạng JSON
export function toFormData(values) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) continue;
    if (value instanceof File || value instanceof Blob) fd.append(key, value);
    else if (Array.isArray(value)) fd.append(key, JSON.stringify(value));
    else if (value === null) fd.append(key, '');
    else fd.append(key, String(value));
  }
  return fd;
}

export const authApi = {
  login: (body) => unwrap(client.post('/auth/login', body)),
  register: (body) => unwrap(client.post('/auth/register', body)),
  me: () => unwrap(client.get('/auth/me')),
  updateMe: (body) => unwrap(client.put('/auth/me', body)),
  changePassword: (body) => unwrap(client.put('/auth/change-password', body)),
};

export const statsApi = {
  public: () => unwrap(client.get('/stats/public')),
};

export const categoryApi = {
  list: () => unwrap(client.get('/categories')),
  create: (body) => unwrap(client.post('/categories', body)),
  update: (id, body) => unwrap(client.put(`/categories/${id}`, body)),
  remove: (id) => unwrap(client.delete(`/categories/${id}`)),
};

export const courseApi = {
  list: (params) => unwrap(client.get('/courses', { params })),
  get: (id) => unwrap(client.get(`/courses/${id}`)),
  teaching: () => unwrap(client.get('/courses/teaching')),
  create: (values) => unwrap(client.post('/courses', toFormData(values))),
  update: (id, values) => unwrap(client.put(`/courses/${id}`, toFormData(values))),
  remove: (id) => unwrap(client.delete(`/courses/${id}`)),
  students: (id) => unwrap(client.get(`/courses/${id}/students`)),
  removeStudent: (id, studentId) => unwrap(client.delete(`/courses/${id}/students/${studentId}`)),
  enroll: (id) => unwrap(client.post(`/courses/${id}/enroll`)),
  unenroll: (id) => unwrap(client.delete(`/courses/${id}/enroll`)),
  lessons: (id) => unwrap(client.get(`/courses/${id}/lessons`)),
  createLesson: (id, values) => unwrap(client.post(`/courses/${id}/lessons`, toFormData(values))),
  reorderLessons: (id, lessonIds) => unwrap(client.put(`/courses/${id}/lessons/reorder`, { lessonIds })),
  assignments: (id) => unwrap(client.get(`/courses/${id}/assignments`)),
  createAssignment: (id, values) => unwrap(client.post(`/courses/${id}/assignments`, toFormData(values))),
};

export const lessonApi = {
  get: (id) => unwrap(client.get(`/lessons/${id}`)),
  update: (id, values) => unwrap(client.put(`/lessons/${id}`, toFormData(values))),
  remove: (id) => unwrap(client.delete(`/lessons/${id}`)),
  complete: (id) => unwrap(client.post(`/lessons/${id}/complete`)),
  uncomplete: (id) => unwrap(client.delete(`/lessons/${id}/complete`)),
  fileUrl: (id) => `/lessons/${id}/download`,
};

export const assignmentApi = {
  get: (id) => unwrap(client.get(`/assignments/${id}`)),
  update: (id, values) => unwrap(client.put(`/assignments/${id}`, toFormData(values))),
  remove: (id) => unwrap(client.delete(`/assignments/${id}`)),
  upcoming: () => unwrap(client.get('/assignments/upcoming')),
  submissions: (id) => unwrap(client.get(`/assignments/${id}/submissions`)),
  submit: (id, values) => unwrap(client.post(`/assignments/${id}/submissions`, toFormData(values))),
  attachmentUrl: (id) => `/assignments/${id}/attachment`,
};

export const submissionApi = {
  mine: () => unwrap(client.get('/submissions/me')),
  pending: (limit = 8) => unwrap(client.get('/submissions/pending', { params: { limit } })),
  grade: (id, body) => unwrap(client.put(`/submissions/${id}/grade`, body)),
  fileUrl: (id) => `/submissions/${id}/download`,
};

export const enrollmentApi = {
  mine: () => unwrap(client.get('/enrollments/me')),
};

export const adminApi = {
  stats: () => unwrap(client.get('/admin/stats')),
  users: (params) => unwrap(client.get('/admin/users', { params })),
  lockUser: (id, reason) => unwrap(client.patch(`/admin/users/${id}/lock`, { reason })),
  unlockUser: (id) => unwrap(client.patch(`/admin/users/${id}/unlock`)),
  courses: (params) => unwrap(client.get('/admin/courses', { params })),
  setCourseStatus: (id, status) => unwrap(client.patch(`/admin/courses/${id}/status`, { status })),
};

// Tệp được bảo vệ bằng JWT nên phải tải qua axios (kèm header) rồi tạo URL tạm
export async function fetchBlob(url, params) {
  const res = await client.get(url, { responseType: 'blob', params });
  return res.data;
}

export async function downloadFile(url, filename) {
  const blob = await fetchBlob(url);
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = filename || 'tai-lieu';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 2000);
}

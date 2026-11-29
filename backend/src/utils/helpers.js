// Các hàm tiện ích dùng chung cho controller
import mongoose from 'mongoose';
import ApiError from './ApiError.js';

// Trả kết quả thành công theo một định dạng thống nhất
export function sendSuccess(res, data, { status = 200, message, pagination } = {}) {
  const body = { success: true };
  if (message) body.message = message;
  body.data = data;
  if (pagination) body.pagination = pagination;
  return res.status(status).json(body);
}

// Phân trang: ?page=1&limit=12
export function getPagination(query, { defaultLimit = 12, maxLimit = 100 } = {}) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, Number.parseInt(query.limit, 10) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit };
}

export function buildPagination(page, limit, total) {
  return { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

// Thoát ký tự đặc biệt để dùng chuỗi tìm kiếm trong RegExp
export function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Chuyển tiếng Việt có dấu thành slug: "Lập trình Web" -> "lap-trinh-web"
export function slugify(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Lấy các trường được phép từ req.body; chuỗi rỗng -> null (để xóa giá trị tùy chọn)
export function pick(body, fields) {
  const out = {};
  for (const f of fields) {
    if (body[f] === undefined) continue;
    out[f] = body[f] === '' ? null : body[f];
  }
  return out;
}

// Nhận mảng chuỗi từ JSON, mảng, hoặc chuỗi nhiều dòng (form-data)
export function parseStringArray(value) {
  if (value === undefined) return undefined;
  if (Array.isArray(value)) return value.map(String).map((s) => s.trim()).filter(Boolean);
  const text = String(value).trim();
  if (!text) return [];
  if (text.startsWith('[')) {
    try {
      const arr = JSON.parse(text);
      if (Array.isArray(arr)) return arr.map(String).map((s) => s.trim()).filter(Boolean);
    } catch {
      // không phải JSON, xử lý như chuỗi nhiều dòng
    }
  }
  return text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
}

export function toBool(value) {
  if (typeof value === 'boolean') return value;
  if (value === undefined || value === null || value === '') return undefined;
  return ['true', '1', 'on', 'yes'].includes(String(value).toLowerCase());
}

export function isObjectId(id) {
  return mongoose.isValidObjectId(id) && /^[a-f\d]{24}$/i.test(String(id));
}

// Kiểm tra :id trên URL là ObjectId hợp lệ trước khi truy vấn
export function assertObjectId(id, label = 'ID') {
  if (!isObjectId(id)) throw ApiError.badRequest(`${label} không hợp lệ`);
}

export const sameId = (a, b) => String(a?._id ?? a) === String(b?._id ?? b);

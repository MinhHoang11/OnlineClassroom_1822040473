// Xử lý lỗi tập trung: mọi lỗi (throw trong controller async, lỗi Mongoose, Multer, JWT...)
// được chuyển thành JSON { success: false, message, errors? } với mã HTTP phù hợp.
import fs from 'node:fs';
import mongoose from 'mongoose';
import multer from 'multer';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const FIELD_LABELS = { email: 'Email', name: 'Tên', slug: 'Đường dẫn', code: 'Mã' };

export function notFound(req, _res, next) {
  next(ApiError.notFound(`Không tìm thấy đường dẫn ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  // Yêu cầu thất bại thì xóa tệp vừa tải lên để không để lại tệp rác
  if (req.file?.path) fs.unlink(req.file.path, () => {});

  let status = err.statusCode || err.status || 500;
  let message = err.message || 'Lỗi máy chủ';
  let errors;
  let code = typeof err.code === 'string' ? err.code : undefined;

  if (err instanceof ApiError) {
    errors = err.errors;
  } else if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    errors = {};
    for (const [field, e] of Object.entries(err.errors)) {
      errors[field] = e instanceof mongoose.Error.CastError ? `Giá trị của "${field}" không hợp lệ` : e.message;
    }
    message = Object.values(errors)[0] || 'Dữ liệu không hợp lệ';
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400;
    message = err.kind === 'ObjectId' ? 'ID không hợp lệ' : `Giá trị của "${err.path}" không hợp lệ`;
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || err.keyPattern || {})[0];
    message = field === 'email' ? 'Email đã được sử dụng' : `${FIELD_LABELS[field] || field} đã tồn tại`;
  } else if (err instanceof multer.MulterError) {
    status = 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `Tệp vượt quá dung lượng cho phép (${env.MAX_FILE_SIZE_MB} MB)`
        : err.code === 'LIMIT_UNEXPECTED_FILE'
          ? `Trường tệp "${err.field}" không hợp lệ`
          : 'Lỗi khi tải tệp lên';
    code = undefined;
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Dữ liệu JSON gửi lên không hợp lệ';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Dữ liệu gửi lên quá lớn';
  }

  if (status >= 500) {
    console.error(err);
    if (env.NODE_ENV === 'production') message = 'Lỗi máy chủ, vui lòng thử lại sau';
  }

  res.status(status).json({ success: false, message, ...(errors && { errors }), ...(code && { code }) });
}

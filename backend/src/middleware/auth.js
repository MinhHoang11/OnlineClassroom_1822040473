// Xác thực JWT và phân quyền theo vai trò
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User, { ROLE_LABELS } from '../models/User.js';
import ApiError from '../utils/ApiError.js';

export const LOCKED_MESSAGE = 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.';

export function signToken(user) {
  return jwt.sign({ id: String(user._id), role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

function readToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : null;
}

async function userFromToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch (err) {
    throw ApiError.unauthorized(
      err.name === 'TokenExpiredError' ? 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại' : 'Token không hợp lệ',
    );
  }
  // Luôn đọc lại người dùng từ CSDL: tài khoản bị khóa sau khi đăng nhập cũng bị chặn ngay
  const user = await User.findById(payload.id);
  if (!user) throw ApiError.unauthorized('Tài khoản không còn tồn tại');
  if (user.isLocked) throw ApiError.forbidden(LOCKED_MESSAGE, 'ACCOUNT_LOCKED');
  return user;
}

// Bắt buộc đăng nhập: gắn req.user
export async function protect(req, _res, next) {
  const token = readToken(req);
  if (!token) throw ApiError.unauthorized();
  req.user = await userFromToken(token);
  next();
}

// Đăng nhập không bắt buộc (trang công khai): có token hợp lệ thì gắn req.user
export async function optionalAuth(req, _res, next) {
  const token = readToken(req);
  if (token) {
    try {
      req.user = await userFromToken(token);
    } catch {
      req.user = undefined;
    }
  }
  next();
}

// Chỉ cho phép các vai trò được liệt kê
export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) throw ApiError.unauthorized();
    if (!roles.includes(req.user.role)) {
      throw ApiError.forbidden(`Chức năng này chỉ dành cho ${roles.map((r) => ROLE_LABELS[r]).join(' / ')}`);
    }
    next();
  };
}

// Giới hạn số lần gọi API đăng nhập/đăng ký để chống dò mật khẩu
import { rateLimit } from 'express-rate-limit';
import env from '../config/env.js';

export const authLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: env.AUTH_RATE_LIMIT,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  handler: (_req, res) =>
    res.status(429).json({ success: false, message: 'Bạn thử quá nhiều lần, vui lòng đợi 10 phút rồi thử lại' }),
});

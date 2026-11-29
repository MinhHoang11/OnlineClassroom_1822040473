// Đăng ký, đăng nhập (JWT), thông tin cá nhân, đổi mật khẩu
import { User } from '../models/index.js';
import { LOCKED_MESSAGE, signToken } from '../middleware/auth.js';
import ApiError from '../utils/ApiError.js';
import { pick, sendSuccess } from '../utils/helpers.js';

const SELF_REGISTER_ROLES = ['student', 'teacher'];

// POST /api/auth/register
export async function register(req, res) {
  const { name, password } = req.body;
  const email = String(req.body.email ?? '').trim().toLowerCase();
  const role = req.body.role ?? 'student';
  if (!SELF_REGISTER_ROLES.includes(role)) {
    throw ApiError.badRequest('Chỉ được đăng ký tài khoản Sinh viên hoặc Giảng viên');
  }
  if (email && (await User.exists({ email }))) throw ApiError.conflict('Email đã được sử dụng');

  const user = await User.create({ name, email, password, role });
  sendSuccess(res, { token: signToken(user), user }, { status: 201, message: 'Đăng ký tài khoản thành công' });
}

// POST /api/auth/login
export async function login(req, res) {
  const email = String(req.body.email ?? '').trim().toLowerCase();
  const password = String(req.body.password ?? '');
  if (!email || !password) throw ApiError.badRequest('Vui lòng nhập email và mật khẩu');

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Email hoặc mật khẩu không đúng');
  }
  if (user.isLocked) throw ApiError.forbidden(LOCKED_MESSAGE, 'ACCOUNT_LOCKED');

  user.lastLoginAt = new Date();
  await user.save({ validateModifiedOnly: true });
  sendSuccess(res, { token: signToken(user), user }, { message: 'Đăng nhập thành công' });
}

// GET /api/auth/me
export async function getMe(req, res) {
  sendSuccess(res, req.user);
}

// PUT /api/auth/me — chỉ cho sửa họ tên, số điện thoại, giới thiệu
export async function updateMe(req, res) {
  Object.assign(req.user, pick(req.body, ['name', 'phone', 'bio']));
  await req.user.save();
  sendSuccess(res, req.user, { message: 'Đã cập nhật thông tin cá nhân' });
}

// PUT /api/auth/change-password
export async function changePassword(req, res) {
  const currentPassword = String(req.body.currentPassword ?? '');
  const newPassword = String(req.body.newPassword ?? '');
  if (!currentPassword || !newPassword) throw ApiError.badRequest('Vui lòng nhập mật khẩu hiện tại và mật khẩu mới');
  if (newPassword.length < 6) throw ApiError.badRequest('Mật khẩu mới phải có ít nhất 6 ký tự');

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) throw ApiError.badRequest('Mật khẩu hiện tại không đúng');
  user.password = newPassword;
  await user.save();
  sendSuccess(res, { token: signToken(user) }, { message: 'Đổi mật khẩu thành công' });
}

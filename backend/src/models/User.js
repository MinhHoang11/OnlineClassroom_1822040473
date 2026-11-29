import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const ROLES = ['admin', 'teacher', 'student'];
export const ROLE_LABELS = { admin: 'Quản trị viên', teacher: 'Giảng viên', student: 'Sinh viên' };

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vui lòng nhập họ tên'],
      trim: true,
      minlength: [2, 'Họ tên phải có ít nhất 2 ký tự'],
      maxlength: [60, 'Họ tên tối đa 60 ký tự'],
    },
    email: {
      type: String,
      required: [true, 'Vui lòng nhập email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email không hợp lệ'],
    },
    password: {
      type: String,
      required: [true, 'Vui lòng nhập mật khẩu'],
      minlength: [6, 'Mật khẩu phải có ít nhất 6 ký tự'],
      select: false, // không bao giờ trả mật khẩu về khi truy vấn
    },
    role: {
      type: String,
      enum: { values: ROLES, message: 'Vai trò không hợp lệ' },
      default: 'student',
      index: true,
    },
    phone: { type: String, trim: true, maxlength: [20, 'Số điện thoại tối đa 20 ký tự'] },
    bio: { type: String, trim: true, maxlength: [500, 'Giới thiệu tối đa 500 ký tự'] },
    isLocked: { type: Boolean, default: false },
    lockedReason: { type: String, trim: true, maxlength: [200, 'Lý do khóa tối đa 200 ký tự'] },
    lockedAt: Date,
    lastLoginAt: Date,
  },
  { timestamps: true },
);

// Băm mật khẩu bằng bcrypt trước khi lưu (chỉ khi mật khẩu thay đổi)
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(String(plain), this.password);
};

userSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('User', userSchema);

## JWT là gì?

**JSON Web Token (JWT)** là chuỗi gồm 3 phần `header.payload.signature`, được máy chủ ký bằng một khóa bí mật. Máy chủ không cần lưu phiên đăng nhập: mỗi yêu cầu chỉ cần gửi kèm token trong header

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Luồng đăng nhập

1. Người dùng gửi email + mật khẩu tới `POST /api/auth/login`.
2. Máy chủ so sánh mật khẩu với bản băm **bcrypt** trong CSDL.
3. Nếu đúng, máy chủ ký token chứa `id` và `role`, hạn dùng 7 ngày.
4. Frontend lưu token và gửi kèm trong mọi yêu cầu cần đăng nhập.

```js
const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
```

## Middleware xác thực và phân quyền

```js
export async function protect(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) throw new ApiError(401, 'Bạn cần đăng nhập');
  const payload = jwt.verify(token, process.env.JWT_SECRET);
  req.user = await User.findById(payload.id);
  next();
}

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new ApiError(403, 'Không có quyền');
  next();
};

router.post('/courses', protect, authorize('teacher'), createCourse);
```

## Lưu ý bảo mật

- Không bao giờ lưu mật khẩu dạng thô; dùng `bcrypt.hash(password, 10)`.
- `JWT_SECRET` phải dài, ngẫu nhiên và chỉ nằm trong `.env`.
- Đọc lại người dùng từ CSDL ở mỗi yêu cầu để tài khoản **bị khóa** bị chặn ngay cả khi token còn hạn.
- Phân biệt mã lỗi: **401** là chưa đăng nhập / token sai, **403** là đã đăng nhập nhưng không đủ quyền.

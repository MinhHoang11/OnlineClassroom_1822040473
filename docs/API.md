# Tài liệu RESTful API – EduNova (Lớp học trực tuyến)

Tổng cộng **50 endpoint**. Base URL khi chạy cục bộ: `http://localhost:5000`.

## Quy ước chung

- Dữ liệu gửi/nhận dạng **JSON**; các API có tải tệp dùng **multipart/form-data** (PDF bài giảng: trường `file`; đề bài: `attachment`; bài nộp: `file`; ảnh bìa: `thumbnail`).
- API cần đăng nhập gửi header `Authorization: Bearer <JWT>` (token nhận từ `/api/auth/login` hoặc `/api/auth/register`, hạn 7 ngày).
- Phản hồi thành công: `{ "success": true, "message"?: "...", "data": ..., "pagination"?: { page, limit, total, totalPages } }`.
- Phản hồi lỗi: `{ "success": false, "message": "...", "errors"?: { "<trường>": "<lỗi>" }, "code"?: "ACCOUNT_LOCKED" }`.

| Mã | Ý nghĩa |
| --- | --- |
| 200 / 201 | Thành công / đã tạo mới |
| 400 | Dữ liệu không hợp lệ (validation, ID sai định dạng, quá hạn nộp...) |
| 401 | Chưa đăng nhập, token sai hoặc hết hạn |
| 403 | Không đủ quyền theo vai trò, không phải chủ khóa học, tài khoản bị khóa |
| 404 | Không tìm thấy dữ liệu hoặc đường dẫn |
| 409 | Trùng dữ liệu (email đã dùng, đã ghi danh, danh mục đang có khóa học) |
| 413 / 429 | Dữ liệu quá lớn / gọi đăng nhập quá nhiều lần |
| 500 | Lỗi máy chủ |

## Danh sách endpoint

### Hệ thống

| Phương thức | Endpoint | Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Công khai | Kiểm tra API đang hoạt động |
| `GET` | `/api/stats/public` | Công khai | Số liệu công khai cho trang chủ (khóa học, sinh viên, giảng viên) |

### Xác thực (Auth)

| Phương thức | Endpoint | Quyền | Mô tả |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Công khai | Đăng ký tài khoản Sinh viên hoặc Giảng viên, trả về JWT |
| `POST` | `/api/auth/login` | Công khai | Đăng nhập, trả về JWT và thông tin người dùng |
| `GET` | `/api/auth/me` | Đã đăng nhập | Thông tin người dùng đang đăng nhập |
| `PUT` | `/api/auth/me` | Đã đăng nhập | Cập nhật họ tên, số điện thoại, giới thiệu |
| `PUT` | `/api/auth/change-password` | Đã đăng nhập | Đổi mật khẩu (trả về token mới) |

### Danh mục (Categories)

| Phương thức | Endpoint | Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/categories` | Công khai | Danh sách danh mục kèm số khóa học |
| `POST` | `/api/categories` | Admin | Thêm danh mục |
| `PUT` | `/api/categories/:id` | Admin | Sửa danh mục |
| `DELETE` | `/api/categories/:id` | Admin | Xóa danh mục (từ chối nếu đang có khóa học) |

### Khóa học (Courses)

| Phương thức | Endpoint | Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/courses` | Công khai | Khóa học đang mở; lọc ?q=&category=&level=&sort=newest|popular|title&page=&limit= |
| `GET` | `/api/courses/teaching` | Giảng viên | Khóa học của giảng viên đang đăng nhập (kèm thống kê, số bài chờ chấm) |
| `GET` | `/api/courses/:id` | Công khai | Chi tiết khóa học, đề cương bài học, trạng thái ghi danh |
| `POST` | `/api/courses` | Giảng viên | Tạo khóa học (multipart/form-data, ảnh bìa: thumbnail) |
| `PUT` | `/api/courses/:id` | GV phụ trách / Admin | Cập nhật khóa học (multipart/form-data) |
| `DELETE` | `/api/courses/:id` | GV phụ trách / Admin | Xóa khóa học kèm bài học, bài tập, bài nộp, ghi danh và tệp |
| `GET` | `/api/courses/:id/students` | GV phụ trách / Admin | Sinh viên đã ghi danh: tiến độ, số bài nộp, điểm trung bình |
| `DELETE` | `/api/courses/:id/students/:studentId` | GV phụ trách / Admin | Xóa sinh viên khỏi lớp |

### Ghi danh (Enrollments)

| Phương thức | Endpoint | Quyền | Mô tả |
| --- | --- | --- | --- |
| `POST` | `/api/courses/:id/enroll` | Sinh viên | Ghi danh khóa học (kiểm tra trạng thái mở, sĩ số, ghi danh trùng) |
| `DELETE` | `/api/courses/:id/enroll` | Sinh viên | Hủy ghi danh |
| `GET` | `/api/enrollments/me` | Sinh viên | Khóa học đã ghi danh kèm tiến độ học tập |

### Bài học / tài liệu (Lessons)

| Phương thức | Endpoint | Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/courses/:id/lessons` | GV phụ trách, Admin, SV đã ghi danh | Danh sách tài liệu của khóa học (SV: kèm trạng thái đã học) |
| `POST` | `/api/courses/:id/lessons` | GV phụ trách | Thêm tài liệu: type = pdf (trường file) | video (videoUrl) | reading (content) |
| `PUT` | `/api/courses/:id/lessons/reorder` | GV phụ trách | Sắp xếp lại thứ tự tài liệu |
| `GET` | `/api/lessons/:id` | GV phụ trách, Admin, SV đã ghi danh | Nội dung bài học (ghi nhận bài học gần nhất của SV) |
| `PUT` | `/api/lessons/:id` | GV phụ trách / Admin | Sửa tài liệu (multipart/form-data) |
| `DELETE` | `/api/lessons/:id` | GV phụ trách / Admin | Xóa tài liệu, tính lại tiến độ sinh viên |
| `GET` | `/api/lessons/:id/download` | GV phụ trách, Admin, SV đã ghi danh | Tải tệp PDF (?inline=true để xem trực tiếp) |
| `POST` | `/api/lessons/:id/complete` | Sinh viên | Đánh dấu đã học xong, trả về tiến độ mới |
| `DELETE` | `/api/lessons/:id/complete` | Sinh viên | Bỏ đánh dấu đã học |

### Bài tập (Assignments)

| Phương thức | Endpoint | Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/courses/:id/assignments` | GV phụ trách, Admin, SV đã ghi danh | Bài tập của khóa (SV: kèm bài nộp của mình; GV: kèm thống kê nộp/chấm) |
| `POST` | `/api/courses/:id/assignments` | GV phụ trách | Tạo bài tập (multipart/form-data, tệp đề bài: attachment) |
| `GET` | `/api/assignments/upcoming` | Sinh viên | Bài tập chưa nộp của các khóa đã ghi danh, theo hạn nộp |
| `GET` | `/api/assignments/:id` | GV phụ trách, Admin, SV đã ghi danh | Chi tiết bài tập (SV: kèm bài nộp và điểm) |
| `PUT` | `/api/assignments/:id` | GV phụ trách / Admin | Sửa bài tập |
| `DELETE` | `/api/assignments/:id` | GV phụ trách / Admin | Xóa bài tập kèm các bài nộp |
| `GET` | `/api/assignments/:id/attachment` | GV phụ trách, Admin, SV đã ghi danh | Tải tệp đề bài |

### Bài nộp & điểm (Submissions)

| Phương thức | Endpoint | Quyền | Mô tả |
| --- | --- | --- | --- |
| `POST` | `/api/assignments/:id/submissions` | Sinh viên | Nộp hoặc nộp lại bài (multipart: file và/hoặc textAnswer); đánh dấu nộp trễ |
| `GET` | `/api/assignments/:id/submissions` | GV phụ trách / Admin | Bài nộp của cả lớp, gồm cả sinh viên chưa nộp |
| `PUT` | `/api/submissions/:id/grade` | GV phụ trách | Chấm điểm (0 – điểm tối đa) và nhận xét |
| `GET` | `/api/submissions/me` | Sinh viên | Bảng điểm của sinh viên theo từng khóa học |
| `GET` | `/api/submissions/pending` | Giảng viên | Bài nộp đang chờ chấm của giảng viên |
| `GET` | `/api/submissions/:id/download` | SV chủ bài, GV phụ trách, Admin | Tải tệp bài nộp |

### Quản trị (Admin)

| Phương thức | Endpoint | Quyền | Mô tả |
| --- | --- | --- | --- |
| `GET` | `/api/admin/stats` | Admin | Thống kê toàn hệ thống |
| `GET` | `/api/admin/users` | Admin | Danh sách người dùng; lọc ?q=&role=&status=active|locked&page= |
| `PATCH` | `/api/admin/users/:id/lock` | Admin | Khóa tài khoản (kèm lý do) |
| `PATCH` | `/api/admin/users/:id/unlock` | Admin | Mở khóa tài khoản |
| `GET` | `/api/admin/courses` | Admin | Mọi khóa học (mọi trạng thái); lọc ?status=&category=&q= |
| `PATCH` | `/api/admin/courses/:id/status` | Admin | Đổi trạng thái khóa học: draft | open | closed |

## Ví dụ

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "sinhvien@example.com", "password": "123456" }
```

```json
{
  "success": true,
  "message": "Đăng nhập thành công",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "6b0c...",
      "name": "Trần Thị Mai",
      "email": "sinhvien@example.com",
      "role": "student"
    }
  }
}
```

Bộ request mẫu cho Postman: [`OnlineClassroom.postman_collection.json`](OnlineClassroom.postman_collection.json) (chạy request **Đăng nhập** trước, token được lưu tự động vào biến `token`).

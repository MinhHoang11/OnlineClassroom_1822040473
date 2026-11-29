# EduNova – Hệ thống Lớp học Trực tuyến (Online Classroom)

Ứng dụng web full-stack xây dựng bằng **MERN Stack** (MongoDB, Express.js, React, Node.js). Giảng viên tạo khóa học, đăng tài liệu (PDF, link video, bài đọc) và giao bài tập. Sinh viên ghi danh, học theo lộ trình, nộp bài (tệp hoặc văn bản) và theo dõi điểm, tiến độ. Quản trị viên quản lý người dùng (khóa/mở khóa tài khoản), danh mục và toàn bộ khóa học.

> Đồ án môn **Phát triển ứng dụng Web** · Sinh viên: **Phan Minh Hoàng** – MSSV **1822040473** · Hình thức: cá nhân
> Đề tài chọn từ danh sách *40 Best Web App Ideas for Students Project* (iTechnolabs): **Online Classroom**.

![Trang chủ EduNova](docs/images/trang-chu.jpg)

## Tính năng

**Xác thực & phân quyền**
- Đăng ký / đăng nhập bằng **JWT**, mật khẩu băm bằng **bcrypt**, giới hạn số lần đăng nhập (rate limit).
- 3 vai trò: **Admin**, **Giảng viên (teacher)**, **Sinh viên (student)**; mọi API kiểm tra quyền ở server, giao diện tự đổi theo vai trò.
- Tài khoản bị khóa bị chặn ngay cả khi token còn hạn.

**Giảng viên**
- CRUD khóa học của mình (mã lớp, danh mục, trình độ, trạng thái Bản nháp/Đang mở/Đã đóng, sĩ số, ảnh bìa, mục tiêu).
- Đăng tài liệu: **tệp PDF** (kiểm tra đúng định dạng PDF), **link video** (tự nhúng YouTube), **bài đọc** Markdown có xem trước; sắp xếp thứ tự.
- Tạo bài tập: hạn nộp, thang điểm, hình thức nộp (tệp / văn bản / cả hai), cho phép nộp trễ, tệp đề bài.
- Xem danh sách sinh viên trong lớp (tiến độ, số bài nộp, điểm trung bình), xuất CSV; chấm điểm và nhận xét từng bài nộp.

**Sinh viên**
- Xem các lớp đang mở (tìm kiếm, lọc danh mục/trình độ, sắp xếp, phân trang) và **ghi danh**.
- Học bài: xem video, đọc PDF ngay trên trang hoặc tải về, đọc bài Markdown; đánh dấu hoàn thành để tính **tiến độ %**.
- Nộp bài (tải tệp kéo-thả và/hoặc nhập văn bản), nộp lại khi chưa chấm; xem điểm, nhận xét và **bảng điểm**.
- Nhận **giấy chứng nhận** khi hoàn thành 100% khóa học.

**Quản trị viên**
- Bảng thống kê toàn hệ thống (biểu đồ người dùng theo vai trò, trạng thái khóa học, khóa học đông sinh viên).
- Quản lý người dùng: tìm kiếm, lọc theo vai trò/trạng thái, **khóa / mở khóa** tài khoản kèm lý do.
- Quản lý danh mục khóa học (thêm/sửa/xóa, màu nhận diện) và mọi khóa học (đổi trạng thái, xóa).

**Trải nghiệm**: giao diện responsive (Tailwind CSS), chế độ sáng/tối, tìm nhanh **Ctrl + K**, thông báo toast, skeleton loading, hiệu ứng chúc mừng khi hoàn thành khóa học.

## Công nghệ

| Phần | Công nghệ |
| --- | --- |
| Frontend | React 19 (Functional Components + Hooks), Vite 8, React Router 7, **Redux Toolkit** (quản lý state tập trung), Axios, Tailwind CSS 4, lucide-react, react-markdown |
| Backend | Node.js (≥ 20.19), Express 5 (RESTful API, kiến trúc Routes – Controllers – Models), Mongoose 9, JWT, bcryptjs, Multer, Helmet, CORS, express-rate-limit |
| Cơ sở dữ liệu | MongoDB: `users`, `categories`, `courses`, `lessons`, `enrollments`, `assignments`, `submissions` |
| Kiểm thử | `node:test` + Supertest (26 test API), kịch bản giao diện tự động bằng Puppeteer |

## Cấu trúc thư mục

```text
OnlineClassroom_1822040473/
├── backend/
│   ├── src/
│   │   ├── config/        # đọc .env, kết nối MongoDB
│   │   ├── models/        # Mongoose schema: User, Category, Course, Lesson, Enrollment, Assignment, Submission
│   │   ├── controllers/   # xử lý nghiệp vụ cho từng nhóm API
│   │   ├── routes/        # khai báo endpoint RESTful
│   │   ├── middleware/    # auth (JWT + phân quyền), upload (Multer), errorHandler, rateLimit
│   │   ├── services/      # kiểm tra quyền khóa học, tính tiến độ, thống kê, xóa dây chuyền
│   │   ├── app.js         # cấu hình Express
│   │   └── server.js      # kết nối DB và khởi động server
│   ├── seed/              # dữ liệu mẫu (npm run seed) + tệp PDF mẫu
│   ├── tests/             # kiểm thử API
│   └── uploads/           # tệp người dùng tải lên (không đưa lên Git)
├── frontend/
│   └── src/
│       ├── api/           # axios client + các hàm gọi API
│       ├── store/         # Redux Toolkit: auth, courses, enrollments, ui
│       ├── components/    # UI dùng chung, layout, route guard
│       ├── pages/         # trang công khai, student/, teacher/, admin/
│       └── hooks/, utils/
└── docs/                  # API.md, Postman collection, ảnh minh họa
```

## Cài đặt và chạy

**Yêu cầu:** Node.js ≥ 20.19 (khuyến nghị 22 LTS hoặc 24) và MongoDB (cài cục bộ tại `mongodb://127.0.0.1:27017` hoặc dùng MongoDB Atlas).

```bash
git clone https://github.com/MinhHoang11/OnlineClassroom_1822040473.git
cd OnlineClassroom_1822040473
```

### 1. Backend (cổng 5000)

```bash
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env  (sửa MONGO_URI, JWT_SECRET nếu cần)
npm run seed                # nạp dữ liệu mẫu (xóa dữ liệu cũ trong CSDL đã cấu hình)
npm run dev                 # hoặc: npm start
```

### 2. Frontend (cổng 5173)

```bash
cd frontend
npm install
npm run dev                 # hoặc: npm start  →  mở http://localhost:5173
```

Vite tự chuyển các yêu cầu `/api` và `/uploads` sang backend `http://localhost:5000`, nên không cần cấu hình CORS khi chạy cục bộ.

### Chạy cả hai bằng một lệnh (tùy chọn, tại thư mục gốc)

```bash
npm install            # cài concurrently
npm run install:all    # cài thư viện cho backend và frontend
npm run seed
npm start              # chạy song song API (5000) và giao diện (5173)
```

### Tài khoản demo (sau khi `npm run seed`, mật khẩu đều là `123456`)

| Vai trò | Email |
| --- | --- |
| Quản trị viên | `admin@example.com` |
| Giảng viên | `giangvien@example.com` (ngoài ra: `gv.bao@example.com`, `gv.tuan@example.com`) |
| Sinh viên | `sinhvien@example.com` (ngoài ra: `sv.nam@example.com`, `sv.khoa@example.com`, …) |

Trang đăng nhập có sẵn nút điền nhanh 3 tài khoản demo.

### Kiểm thử API

```bash
cd backend
npm test          # 26 test: xác thực, phân quyền, khóa học, tài liệu, ghi danh, nộp bài, chấm điểm, quản trị
```

Bộ test dùng CSDL riêng `online_classroom_test` (có thể đổi bằng biến `MONGO_URI_TEST`).

## Biến môi trường

`backend/.env` (xem `backend/.env.example`):

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `PORT` | `5000` | Cổng API |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/online_classroom` | Chuỗi kết nối MongoDB |
| `JWT_SECRET` | *(bắt buộc khi production)* | Khóa bí mật ký JWT |
| `JWT_EXPIRES_IN` | `7d` | Thời hạn token |
| `CLIENT_URL` | `http://localhost:5173` | Địa chỉ frontend được phép gọi API (CORS) |
| `UPLOAD_DIR` | `uploads` | Thư mục lưu tệp tải lên |
| `MAX_FILE_SIZE_MB` | `20` | Dung lượng tối đa mỗi tệp |
| `AUTH_RATE_LIMIT` | `30` | Số lần đăng nhập/đăng ký tối đa mỗi 10 phút |

`frontend/.env` (tùy chọn, xem `frontend/.env.example`): `VITE_API_URL` (mặc định `/api`), `VITE_PROXY_TARGET` (mặc định `http://localhost:5000`).

## API

50 endpoint RESTful, ví dụ:

| Phương thức | Endpoint | Quyền | Mô tả |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register`, `/api/auth/login` | Công khai | Đăng ký, đăng nhập (JWT) |
| `GET` | `/api/courses` | Công khai | Khóa học đang mở (tìm kiếm, lọc, phân trang) |
| `POST` | `/api/courses` | Giảng viên | Tạo khóa học |
| `POST` | `/api/courses/:id/enroll` | Sinh viên | Ghi danh |
| `POST` | `/api/courses/:id/lessons` | Giảng viên | Đăng tài liệu PDF / video / bài đọc |
| `POST` | `/api/assignments/:id/submissions` | Sinh viên | Nộp bài (tệp hoặc văn bản) |
| `PUT` | `/api/submissions/:id/grade` | Giảng viên | Chấm điểm |
| `PATCH` | `/api/admin/users/:id/lock` | Admin | Khóa tài khoản |

Tài liệu đầy đủ: [docs/API.md](docs/API.md) · Postman: [docs/OnlineClassroom.postman_collection.json](docs/OnlineClassroom.postman_collection.json)

## Ảnh màn hình

| | |
| --- | --- |
| ![Bảng điều khiển sinh viên](docs/images/sinh-vien-bang-dieu-khien.jpg) | ![Học bài: xem PDF ngay trên trang](docs/images/sinh-vien-hoc-bai.jpg) |
| ![Nộp bài tập](docs/images/sinh-vien-nop-bai.jpg) | ![Giảng viên quản lý tài liệu](docs/images/giang-vien-tai-lieu.jpg) |
| ![Giảng viên chấm bài](docs/images/giang-vien-cham-bai.jpg) | ![Giấy chứng nhận hoàn thành](docs/images/giay-chung-nhan.jpg) |
| ![Admin: tổng quan](docs/images/admin-tong-quan.jpg) | ![Admin: quản lý người dùng](docs/images/admin-nguoi-dung.jpg) |

![Giao diện tối](docs/images/giao-dien-toi.jpg)

## Ghi chú

- Thư mục `node_modules/`, tệp `.env` và tệp người dùng tải lên (`backend/uploads/`) đã được loại trừ bằng `.gitignore`.
- Video mẫu trong dữ liệu seed là các bài giảng công khai trên YouTube (nhúng qua `youtube-nocookie.com`).

---
© 2026 Phan Minh Hoàng · Giấy phép MIT

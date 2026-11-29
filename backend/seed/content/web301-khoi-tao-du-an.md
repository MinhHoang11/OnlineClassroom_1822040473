## Mục tiêu bài học

Sau bài này, bạn sẽ tự khởi tạo được một dự án **Node.js + Express** có cấu trúc rõ ràng, sẵn sàng mở rộng thành RESTful API cho ứng dụng MERN.

## 1. Khởi tạo dự án

```bash
mkdir backend && cd backend
npm init -y
npm install express mongoose cors jsonwebtoken bcryptjs
```

Thêm `"type": "module"` vào `package.json` để dùng cú pháp `import/export`, và hai script:

```json
"scripts": {
  "start": "node src/server.js",
  "dev": "node --watch src/server.js"
}
```

## 2. Cấu trúc thư mục đề xuất

```text
backend/
├── src/
│   ├── config/        # kết nối CSDL, đọc biến môi trường
│   ├── models/        # Mongoose schema
│   ├── controllers/   # xử lý nghiệp vụ cho từng route
│   ├── routes/        # khai báo endpoint
│   ├── middleware/    # xác thực, upload, xử lý lỗi
│   ├── app.js         # cấu hình Express
│   └── server.js      # kết nối DB rồi lắng nghe cổng
└── .env               # biến môi trường (không đưa lên Git)
```

Tách **routes – controllers – models** giúp mỗi tầng chỉ làm một việc: route khai báo đường dẫn, controller xử lý yêu cầu, model mô tả dữ liệu.

## 3. Ứng dụng Express tối thiểu

```js
import express from 'express';
const app = express();
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API đang hoạt động' });
});

app.listen(5000, () => console.log('Server chạy tại http://localhost:5000'));
```

## 4. Ghi nhớ

- Luôn có file `.env.example` mô tả các biến cần thiết, còn `.env` thật thì đưa vào `.gitignore`.
- Express 5 tự bắt lỗi của hàm `async`, nên controller có thể `throw` lỗi và để middleware xử lý lỗi tập trung trả về JSON.
- Đặt tên endpoint theo **danh từ số nhiều** (`/api/courses`, `/api/users`) và dùng đúng phương thức HTTP: `GET`, `POST`, `PUT/PATCH`, `DELETE`.

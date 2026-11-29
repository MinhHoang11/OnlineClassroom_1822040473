// Điểm khởi động: kết nối MongoDB rồi mở cổng HTTP
import app from './app.js';
import env from './config/env.js';
import { connectDB } from './config/db.js';

try {
  await connectDB();
  app.listen(env.PORT, () => {
    console.log(`API Lớp học trực tuyến đang chạy tại http://localhost:${env.PORT}/api (${env.NODE_ENV})`);
  });
} catch (err) {
  console.error('Không kết nối được MongoDB:', err.message);
  console.error('Hãy kiểm tra MongoDB đã chạy và biến MONGO_URI trong file .env');
  process.exit(1);
}

// Đọc cấu hình từ biến môi trường (file .env).
// Node.js >= 20.12 có sẵn process.loadEnvFile nên không cần thư viện dotenv.
// Biến đã có sẵn trong môi trường (ví dụ khi chạy test) được ưu tiên hơn giá trị trong .env.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const envFile = path.join(ROOT_DIR, '.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT) || 5000,
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/online_classroom',
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  UPLOAD_DIR: path.resolve(ROOT_DIR, process.env.UPLOAD_DIR || 'uploads'),
  MAX_FILE_SIZE_MB: Number(process.env.MAX_FILE_SIZE_MB) || 20,
  AUTH_RATE_LIMIT: Number(process.env.AUTH_RATE_LIMIT) || 30,
  ROOT_DIR,
};

if (!env.JWT_SECRET) {
  if (env.NODE_ENV === 'production') throw new Error('Thiếu JWT_SECRET trong file .env');
  env.JWT_SECRET = 'dev-secret-chi-dung-khi-phat-trien';
  if (env.NODE_ENV !== 'test') console.warn('[Cảnh báo] Chưa đặt JWT_SECRET trong .env, đang dùng khóa mặc định cho môi trường phát triển.');
}

export default env;

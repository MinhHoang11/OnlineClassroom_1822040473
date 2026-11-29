// Chuẩn bị môi trường kiểm thử: CSDL riêng (*_test) và thư mục uploads tạm
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.NODE_ENV = 'test';
process.env.MONGO_URI = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/online_classroom_test';
process.env.UPLOAD_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'online-classroom-test-'));

const { default: mongoose } = await import('mongoose');
const { default: app } = await import('../src/app.js');
const { connectDB } = await import('../src/config/db.js');
const { default: env } = await import('../src/config/env.js');

export { app, env, mongoose };

export async function openTestDb() {
  await connectDB();
  const name = mongoose.connection.name;
  // Chốt an toàn: chỉ được xóa CSDL có tên kết thúc bằng _test
  if (!name.endsWith('_test')) throw new Error(`Từ chối chạy test trên CSDL "${name}"`);
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
}

export async function closeTestDb() {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  fs.rmSync(env.UPLOAD_DIR, { recursive: true, force: true });
}

// Tệp PDF nhỏ hợp lệ để thử tải lên
export const PDF_BYTES = Buffer.from(
  '%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n' +
    '3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n',
  'latin1',
);

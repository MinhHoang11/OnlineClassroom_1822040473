// Cấu hình ứng dụng Express (tách khỏi server.js để kiểm thử bằng supertest)
import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import env from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import routes from './routes/index.js';

const app = express();

app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: env.CLIENT_URL.split(',').map((s) => s.trim()),
    exposedHeaders: ['Content-Disposition'],
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));
app.use((req, _res, next) => {
  req.body ??= {}; // Express 5 để req.body = undefined khi không có body
  next();
});
if (env.NODE_ENV === 'development') app.use(morgan('dev'));

// Ảnh bìa khóa học là công khai; tài liệu/bài nộp chỉ tải qua API có kiểm tra quyền
app.use('/uploads/thumbnails', express.static(path.join(env.UPLOAD_DIR, 'thumbnails'), { maxAge: '7d' }));

app.use('/api', routes);

// Chế độ production: phục vụ luôn bản build của frontend (frontend/dist)
const dist = path.resolve(env.ROOT_DIR, '..', 'frontend', 'dist');
if (env.NODE_ENV === 'production' && fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api\/|uploads\/).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);

export default app;

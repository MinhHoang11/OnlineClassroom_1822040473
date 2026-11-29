// Tải tệp lên bằng Multer: lưu vào uploads/<thư mục>/, CSDL chỉ lưu metadata
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const KINDS = {
  pdf: { exts: ['.pdf'], label: 'PDF (.pdf)' },
  document: {
    exts: ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.txt', '.md', '.zip', '.rar', '.7z', '.png', '.jpg', '.jpeg'],
    label: 'PDF, Word, PowerPoint, Excel, TXT, ZIP/RAR/7Z hoặc ảnh',
  },
  image: { exts: ['.png', '.jpg', '.jpeg', '.webp'], label: 'ảnh PNG, JPG hoặc WEBP' },
};

function createUploader(folder, kind, field) {
  const dir = path.join(env.UPLOAD_DIR, folder);
  const storage = multer.diskStorage({
    destination(_req, _file, cb) {
      fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename(_req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
    },
  });
  const upload = multer({
    storage,
    defParamCharset: 'utf8', // giữ đúng tên tệp tiếng Việt
    limits: { fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024, files: 1 },
    fileFilter(_req, file, cb) {
      const ext = path.extname(file.originalname).toLowerCase();
      if (!KINDS[kind].exts.includes(ext)) return cb(ApiError.badRequest(`Chỉ chấp nhận tệp ${KINDS[kind].label}`));
      cb(null, true);
    },
  }).single(field);

  return (req, res, next) => {
    upload(req, res, (err) => {
      if (err) return next(err);
      if (!req.file) return next();
      req.file.relativePath = `${folder}/${req.file.filename}`;
      // Tệp PDF phải thật sự là PDF (4 byte đầu là %PDF), không chỉ đổi đuôi
      if (kind === 'pdf') {
        const head = Buffer.alloc(4);
        const fd = fs.openSync(req.file.path, 'r');
        fs.readSync(fd, head, 0, 4, 0);
        fs.closeSync(fd);
        if (head.toString('latin1') !== '%PDF') return next(ApiError.badRequest('Tệp tải lên không phải tệp PDF hợp lệ'));
      }
      next();
    });
  };
}

export const uploadMaterial = createUploader('materials', 'pdf', 'file');
export const uploadSubmission = createUploader('submissions', 'document', 'file');
export const uploadAttachment = createUploader('assignments', 'document', 'attachment');
export const uploadThumbnail = createUploader('thumbnails', 'image', 'thumbnail');

// Metadata lưu vào CSDL
export function fileInfo(file) {
  return { originalName: file.originalname, fileName: file.relativePath, mimeType: file.mimetype, size: file.size };
}

export function absolutePath(fileName) {
  const full = path.resolve(env.UPLOAD_DIR, fileName);
  // Chặn đường dẫn thoát ra ngoài thư mục uploads (../)
  if (!full.startsWith(env.UPLOAD_DIR + path.sep)) throw ApiError.badRequest('Đường dẫn tệp không hợp lệ');
  return full;
}

export function removeStoredFile(fileName) {
  if (!fileName) return;
  try {
    fs.unlinkSync(absolutePath(fileName.replace(/^\/?uploads\//, '')));
  } catch {
    // tệp đã bị xóa trước đó
  }
}

// Gửi tệp về trình duyệt với đúng tên gốc
export function sendStoredFile(res, file, { inline = false } = {}) {
  if (!file?.fileName) throw ApiError.notFound('Không có tệp đính kèm');
  const full = absolutePath(file.fileName);
  if (!fs.existsSync(full)) throw ApiError.notFound('Tệp không còn tồn tại trên máy chủ');
  if (inline) {
    res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(file.originalName)}`);
    return res.sendFile(full, { headers: { 'Content-Type': file.mimeType || 'application/octet-stream' } });
  }
  return res.download(full, file.originalName);
}

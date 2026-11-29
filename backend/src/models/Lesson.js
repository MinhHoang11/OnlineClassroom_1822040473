import mongoose from 'mongoose';
import fileSchema from './fileSchema.js';

// Bài học / tài liệu của khóa học: tệp PDF, link video hoặc bài đọc
export const LESSON_TYPES = ['pdf', 'video', 'reading'];

const isHttpUrl = (s) => /^https?:\/\/\S+$/i.test(String(s || ''));

const lessonSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: {
      type: String,
      required: [true, 'Vui lòng nhập tiêu đề bài học'],
      trim: true,
      maxlength: [150, 'Tiêu đề tối đa 150 ký tự'],
    },
    type: {
      type: String,
      enum: { values: LESSON_TYPES, message: 'Loại tài liệu phải là PDF, Video hoặc Bài đọc' },
      required: [true, 'Vui lòng chọn loại tài liệu'],
    },
    description: { type: String, trim: true, maxlength: [500, 'Mô tả tối đa 500 ký tự'] },
    content: { type: String, maxlength: [50000, 'Bài đọc tối đa 50.000 ký tự'] }, // type = reading
    videoUrl: { type: String, trim: true }, // type = video
    file: fileSchema, // type = pdf
    duration: { type: Number, min: [0, 'Thời lượng không được âm'] }, // phút
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

// Mỗi loại tài liệu bắt buộc có dữ liệu tương ứng
lessonSchema.pre('validate', function checkByType() {
  if (this.type === 'video' && !isHttpUrl(this.videoUrl)) {
    this.invalidate('videoUrl', 'Vui lòng nhập link video hợp lệ (bắt đầu bằng http:// hoặc https://)');
  }
  if (this.type === 'reading' && !String(this.content || '').trim()) {
    this.invalidate('content', 'Vui lòng nhập nội dung bài đọc');
  }
  if (this.type === 'pdf' && !this.file?.fileName) {
    this.invalidate('file', 'Vui lòng chọn tệp PDF');
  }
});

lessonSchema.index({ course: 1, order: 1 });
lessonSchema.set('toJSON', { versionKey: false });

export default mongoose.model('Lesson', lessonSchema);

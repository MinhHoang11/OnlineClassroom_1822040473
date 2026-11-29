import mongoose from 'mongoose';
import fileSchema from './fileSchema.js';

export const SUBMISSION_TYPES = ['file', 'text', 'both']; // nộp tệp | nộp văn bản | cả hai

const assignmentSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: {
      type: String,
      required: [true, 'Vui lòng nhập tên bài tập'],
      trim: true,
      maxlength: [150, 'Tên bài tập tối đa 150 ký tự'],
    },
    description: {
      type: String,
      required: [true, 'Vui lòng nhập yêu cầu bài tập'],
      trim: true,
      maxlength: [10000, 'Yêu cầu bài tập tối đa 10.000 ký tự'],
    },
    dueDate: { type: Date, required: [true, 'Vui lòng chọn hạn nộp'] },
    maxScore: {
      type: Number,
      default: 10,
      min: [1, 'Điểm tối đa phải từ 1 trở lên'],
      max: [100, 'Điểm tối đa không quá 100'],
    },
    submissionType: {
      type: String,
      enum: { values: SUBMISSION_TYPES, message: 'Hình thức nộp không hợp lệ' },
      default: 'both',
    },
    allowLate: { type: Boolean, default: true }, // cho phép nộp sau hạn (bị đánh dấu nộp trễ)
    attachment: fileSchema, // tệp đề bài (tùy chọn)
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

assignmentSchema.set('toJSON', { versionKey: false });

export default mongoose.model('Assignment', assignmentSchema);

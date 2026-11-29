import mongoose from 'mongoose';
import fileSchema from './fileSchema.js';

// Bài nộp của sinh viên cho một bài tập
const submissionSchema = new mongoose.Schema(
  {
    assignment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    textAnswer: { type: String, maxlength: [20000, 'Bài làm tối đa 20.000 ký tự'] },
    file: fileSchema,
    status: { type: String, enum: ['submitted', 'graded'], default: 'submitted' },
    isLate: { type: Boolean, default: false },
    attempt: { type: Number, default: 1 }, // số lần nộp
    submittedAt: { type: Date, default: Date.now },
    score: { type: Number, min: [0, 'Điểm không được âm'] },
    feedback: { type: String, trim: true, maxlength: [2000, 'Nhận xét tối đa 2.000 ký tự'] },
    gradedAt: Date,
    gradedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

// Mỗi sinh viên có một bài nộp cho mỗi bài tập (nộp lại sẽ cập nhật bài cũ)
submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });
submissionSchema.set('toJSON', { versionKey: false });

export default mongoose.model('Submission', submissionSchema);

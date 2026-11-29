import mongoose from 'mongoose';

// Ghi danh: sinh viên tham gia khóa học + tiến trình học tập
const enrollmentSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    status: { type: String, enum: ['active', 'completed'], default: 'active' },
    completedLessons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }],
    progress: { type: Number, default: 0, min: 0, max: 100 }, // % bài học đã hoàn thành
    lastLesson: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }, // bài học mở gần nhất ("Tiếp tục học")
    lastAccessedAt: Date,
    enrolledAt: { type: Date, default: Date.now },
    completedAt: Date,
  },
  { timestamps: true },
);

// Mỗi sinh viên chỉ ghi danh một lần vào một khóa học
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
enrollmentSchema.set('toJSON', { versionKey: false });

export default mongoose.model('Enrollment', enrollmentSchema);

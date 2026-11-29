import mongoose from 'mongoose';

export const COURSE_STATUS = ['draft', 'open', 'closed']; // nháp | đang mở ghi danh | đã đóng
export const COURSE_LEVELS = ['beginner', 'intermediate', 'advanced'];

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Vui lòng nhập tên khóa học'],
      trim: true,
      minlength: [5, 'Tên khóa học phải có ít nhất 5 ký tự'],
      maxlength: [120, 'Tên khóa học tối đa 120 ký tự'],
    },
    code: { type: String, trim: true, uppercase: true, maxlength: [20, 'Mã lớp tối đa 20 ký tự'] },
    summary: { type: String, trim: true, maxlength: [200, 'Mô tả ngắn tối đa 200 ký tự'] },
    description: {
      type: String,
      required: [true, 'Vui lòng nhập mô tả khóa học'],
      trim: true,
      maxlength: [5000, 'Mô tả tối đa 5000 ký tự'],
    },
    outcomes: [{ type: String, trim: true, maxlength: 200 }], // mục tiêu: "Bạn sẽ học được"
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: [true, 'Vui lòng chọn danh mục'] },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    level: {
      type: String,
      enum: { values: COURSE_LEVELS, message: 'Trình độ không hợp lệ' },
      default: 'beginner',
    },
    status: {
      type: String,
      enum: { values: COURSE_STATUS, message: 'Trạng thái không hợp lệ' },
      default: 'draft',
      index: true,
    },
    thumbnail: { type: String, trim: true }, // /uploads/thumbnails/<tên tệp>
    maxStudents: { type: Number, min: [0, 'Sĩ số tối đa không được âm'], default: 0 }, // 0 = không giới hạn
    startDate: Date,
    endDate: Date,
  },
  { timestamps: true },
);

courseSchema.pre('validate', function checkCourse() {
  if (this.startDate && this.endDate && this.endDate < this.startDate) {
    this.invalidate('endDate', 'Ngày kết thúc phải sau ngày bắt đầu');
  }
  // Không nhập mô tả ngắn thì lấy đoạn đầu của mô tả chi tiết
  if (!this.summary && this.description) {
    const text = this.description.replace(/\s+/g, ' ').trim();
    this.summary = text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text;
  }
});

courseSchema.set('toJSON', { versionKey: false });

export default mongoose.model('Course', courseSchema);

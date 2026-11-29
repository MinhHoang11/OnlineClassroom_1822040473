import mongoose from 'mongoose';

// Thông tin tệp đã tải lên (lưu trên đĩa trong thư mục uploads/, CSDL chỉ giữ metadata)
const fileSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true }, // tên tệp gốc trên máy người dùng
    fileName: { type: String, required: true }, // đường dẫn tương đối trong uploads/, ví dụ materials/1700000000-ab12.pdf
    mimeType: String,
    size: Number, // byte
  },
  { _id: false },
);

export default fileSchema;

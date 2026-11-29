import mongoose from 'mongoose';
import { slugify } from '../utils/helpers.js';

// Danh mục khóa học (do Admin quản lý)
const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Vui lòng nhập tên danh mục'],
      unique: true,
      trim: true,
      maxlength: [60, 'Tên danh mục tối đa 60 ký tự'],
    },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, maxlength: [300, 'Mô tả tối đa 300 ký tự'] },
    color: { type: String, trim: true, match: [/^#[0-9a-f]{6}$/i, 'Màu phải có dạng #RRGGBB'], default: '#4f46e5' },
  },
  { timestamps: true },
);

categorySchema.pre('validate', function makeSlug() {
  if (this.name && (this.isModified('name') || !this.slug)) this.slug = slugify(this.name);
});

categorySchema.set('toJSON', { versionKey: false });

export default mongoose.model('Category', categorySchema);

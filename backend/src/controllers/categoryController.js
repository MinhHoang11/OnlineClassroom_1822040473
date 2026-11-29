// Danh mục khóa học: ai cũng xem được, chỉ Admin thêm/sửa/xóa
import { Category, Course } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { assertObjectId, pick, sendSuccess } from '../utils/helpers.js';

// GET /api/categories — kèm số khóa học đang mở và tổng số khóa học của từng danh mục
export async function listCategories(_req, res) {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ name: 1 }).lean(),
    Course.aggregate([
      {
        $group: {
          _id: '$category',
          total: { $sum: 1 },
          open: { $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] } },
        },
      },
    ]),
  ]);
  const byId = new Map(counts.map((c) => [String(c._id), c]));
  sendSuccess(
    res,
    categories.map((c) => ({
      ...c,
      courseCount: byId.get(String(c._id))?.total || 0,
      openCourseCount: byId.get(String(c._id))?.open || 0,
    })),
  );
}

// POST /api/categories
export async function createCategory(req, res) {
  const category = await Category.create(pick(req.body, ['name', 'description', 'color']));
  sendSuccess(res, category, { status: 201, message: 'Đã thêm danh mục' });
}

// PUT /api/categories/:id
export async function updateCategory(req, res) {
  assertObjectId(req.params.id, 'ID danh mục');
  const category = await Category.findById(req.params.id);
  if (!category) throw ApiError.notFound('Không tìm thấy danh mục');
  Object.assign(category, pick(req.body, ['name', 'description', 'color']));
  await category.save();
  sendSuccess(res, category, { message: 'Đã cập nhật danh mục' });
}

// DELETE /api/categories/:id — không cho xóa danh mục đang có khóa học
export async function deleteCategory(req, res) {
  assertObjectId(req.params.id, 'ID danh mục');
  const category = await Category.findById(req.params.id);
  if (!category) throw ApiError.notFound('Không tìm thấy danh mục');
  const used = await Course.countDocuments({ category: category._id });
  if (used) throw ApiError.conflict(`Không thể xóa: danh mục đang có ${used} khóa học`);
  await category.deleteOne();
  sendSuccess(res, { _id: category._id }, { message: 'Đã xóa danh mục' });
}

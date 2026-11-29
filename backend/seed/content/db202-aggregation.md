## Aggregation Pipeline

Aggregation xử lý dữ liệu qua **chuỗi các giai đoạn (stage)**; đầu ra của stage trước là đầu vào của stage sau.

```js
db.enrollments.aggregate([
  { $match: { status: 'active' } },
  { $group: { _id: '$course', soSinhVien: { $sum: 1 } } },
  { $sort: { soSinhVien: -1 } },
  { $limit: 5 },
  { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'khoaHoc' } },
  { $unwind: '$khoaHoc' },
  { $project: { _id: 0, ten: '$khoaHoc.title', soSinhVien: 1 } },
]);
```

Truy vấn trên trả về **5 khóa học đông sinh viên nhất** kèm tên khóa học.

## Các stage thường dùng

| Stage | Tác dụng |
| --- | --- |
| `$match` | lọc tài liệu (nên đặt đầu tiên để dùng được index) |
| `$group` | gom nhóm và tính `$sum`, `$avg`, `$max`... |
| `$lookup` | nối với collection khác (tương tự JOIN) |
| `$project` | chọn / đổi tên / tính trường mới |
| `$sort`, `$limit`, `$skip` | sắp xếp và phân trang |

## Mẹo

- Đặt `$match` và `$sort` sớm để giảm lượng dữ liệu đi qua pipeline.
- Trong Mongoose, `Model.aggregate()` **không tự ép kiểu**: chuỗi id phải đổi thành `ObjectId` trước khi so khớp.

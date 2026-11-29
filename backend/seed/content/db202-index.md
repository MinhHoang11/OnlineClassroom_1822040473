## Vì sao cần index?

Không có index, MongoDB phải quét **toàn bộ collection** (COLLSCAN) để tìm tài liệu. Index giống mục lục của cuốn sách: giúp tìm nhanh mà không đọc hết.

## Tạo index

```js
db.users.createIndex({ email: 1 }, { unique: true });          // đơn trường, duy nhất
db.enrollments.createIndex({ student: 1, course: 1 }, { unique: true }); // kết hợp
```

Trong Mongoose có thể khai báo ngay trong schema:

```js
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
```

Index duy nhất trên `(student, course)` vừa tăng tốc truy vấn, vừa **chặn sinh viên ghi danh trùng** một khóa học.

## Kiểm tra truy vấn với explain

```js
db.courses.find({ status: 'open' }).explain('executionStats');
```

Hãy tìm `IXSCAN` (dùng index) thay vì `COLLSCAN`, và so sánh `totalDocsExamined` với `nReturned`.

## Đánh đổi

Index tăng tốc đọc nhưng làm chậm ghi và tốn bộ nhớ. Chỉ tạo index cho các trường **thường xuyên dùng để lọc, sắp xếp hoặc bắt buộc duy nhất**.

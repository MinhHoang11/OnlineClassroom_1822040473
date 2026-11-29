## Chuẩn hóa là gì?

**Chuẩn hóa (normalization)** là quá trình tách bảng để loại bỏ dữ liệu trùng lặp và tránh lỗi khi thêm, sửa, xóa.

## Dạng chuẩn 1 (1NF)

Mỗi ô chỉ chứa **một giá trị nguyên tố**, không có nhóm lặp.

- Sai: cột `SoDienThoai` chứa `"0901..., 0912..."`.
- Đúng: tách thành bảng `DienThoai(MaSV, SoDienThoai)`.

## Dạng chuẩn 2 (2NF)

Đạt 1NF và mọi thuộc tính không khóa **phụ thuộc đầy đủ** vào khóa chính (không phụ thuộc vào một phần của khóa ghép).

Bảng `KetQua(MaSV, MaMon, Diem, TenMon)`: `TenMon` chỉ phụ thuộc `MaMon` → tách `MonHoc(MaMon, TenMon)`.

## Dạng chuẩn 3 (3NF)

Đạt 2NF và **không có phụ thuộc bắc cầu**: thuộc tính không khóa không phụ thuộc vào thuộc tính không khóa khác.

Bảng `SinhVien(MaSV, HoTen, MaLop, TenLop)`: `TenLop` phụ thuộc `MaLop` → tách `Lop(MaLop, TenLop)`.

## Ghi nhớ

> Mỗi thông tin chỉ nên được lưu ở **một nơi**.

Trong thực tế, đôi khi ta chấp nhận phi chuẩn hóa có kiểm soát để tăng tốc đọc, nhất là với CSDL NoSQL như MongoDB.

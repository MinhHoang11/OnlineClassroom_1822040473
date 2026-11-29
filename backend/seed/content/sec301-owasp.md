## OWASP Top 10

OWASP Top 10 là danh sách 10 nhóm lỗ hổng phổ biến và nguy hiểm nhất của ứng dụng web, được cộng đồng OWASP cập nhật định kỳ.

## Một số lỗ hổng tiêu biểu

| Lỗ hổng | Ví dụ | Cách phòng tránh |
| --- | --- | --- |
| Broken Access Control | sinh viên sửa được khóa học của giảng viên | kiểm tra quyền ở **server** cho mọi yêu cầu |
| Injection | `{"email": {"$gt": ""}}` vượt qua đăng nhập | ép kiểu đầu vào, không ghép chuỗi truy vấn |
| Cryptographic Failures | lưu mật khẩu dạng thô | băm bằng bcrypt, dùng HTTPS |
| Security Misconfiguration | để lộ stack trace lỗi 500 | ẩn chi tiết lỗi ở production, dùng `helmet` |

## Nguyên tắc cốt lõi

- **Không tin dữ liệu từ client**: mọi kiểm tra ở frontend đều phải kiểm tra lại ở backend.
- **Quyền tối thiểu**: mỗi vai trò chỉ làm được đúng việc của mình.
- Giới hạn số lần đăng nhập để chống dò mật khẩu (rate limit).

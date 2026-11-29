## CI/CD với GitHub Actions

**CI (Continuous Integration)** tự động chạy kiểm thử mỗi lần đẩy code; **CD (Continuous Delivery/Deployment)** tự động triển khai khi kiểm thử đạt.

## Workflow kiểm thử backend

Tạo file `.github/workflows/test.yml`:

```yaml
name: Kiem thu API
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      mongo:
        image: mongo:8
        ports: ["27017:27017"]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
        working-directory: backend
      - run: npm test
        working-directory: backend
```

## Đọc kết quả

Vào tab **Actions** của repository: dấu ✓ xanh là đạt, ✗ đỏ là lỗi. Bấm vào từng bước để xem log chi tiết.

## Bí mật

Không ghi mật khẩu, token trong workflow. Lưu tại **Settings → Secrets and variables → Actions** rồi dùng `${{ secrets.TEN_BIEN }}`.

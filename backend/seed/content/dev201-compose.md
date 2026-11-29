## Docker Compose là gì?

Docker Compose khai báo **nhiều container** trong một file `docker-compose.yml` và khởi động tất cả bằng một lệnh.

```yaml
services:
  mongo:
    image: mongo:8
    volumes:
      - mongo-data:/data/db

  api:
    build: ./backend
    environment:
      MONGO_URI: mongodb://mongo:27017/online_classroom
      JWT_SECRET: ${JWT_SECRET}
    depends_on:
      - mongo
    ports:
      - "5000:5000"

  web:
    build: ./frontend
    ports:
      - "8080:80"

volumes:
  mongo-data:
```

## Các lệnh hay dùng

```bash
docker compose up -d        # chạy nền toàn bộ hệ thống
docker compose logs -f api  # xem log của API
docker compose down         # dừng và xóa container
```

## Lưu ý

- Các service gọi nhau bằng **tên service** (`mongo`), không dùng `localhost`.
- Dữ liệu MongoDB nằm trong **volume** nên không mất khi xóa container.

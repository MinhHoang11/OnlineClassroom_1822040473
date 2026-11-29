## Dockerfile cho API Node.js

```dockerfile
FROM node:22-alpine
WORKDIR /app

# Cài thư viện trước để tận dụng cache của Docker
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .
ENV NODE_ENV=production
EXPOSE 5000
CMD ["node", "src/server.js"]
```

## Build và chạy

```bash
docker build -t online-classroom-api .
docker run -p 5000:5000 --env-file .env online-classroom-api
```

## File .dockerignore

```text
node_modules
.env
uploads
```

Không đưa `node_modules` và `.env` vào image: image nhẹ hơn và không lộ bí mật.

## Mẹo tối ưu

- Dùng image `alpine` hoặc `slim` để giảm dung lượng.
- Sắp xếp lệnh từ **ít thay đổi đến hay thay đổi** để Docker tái sử dụng các lớp (layer) đã build.
- Chạy ứng dụng bằng người dùng không phải root: `USER node`.

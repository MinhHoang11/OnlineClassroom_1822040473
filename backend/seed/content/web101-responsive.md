## Responsive là gì?

Trang web **responsive** tự điều chỉnh bố cục để hiển thị tốt trên điện thoại, máy tính bảng và máy tính.

## Thẻ viewport

Luôn có trong `<head>`:

```html
<meta name="viewport" content="width=device-width, initial-scale=1" />
```

## Mobile-first với media query

Viết CSS cho màn hình nhỏ trước, rồi mở rộng cho màn hình lớn:

```css
.the { padding: 12px; }

@media (min-width: 768px) {
  .the { padding: 24px; }
}

@media (min-width: 1024px) {
  .luoi { grid-template-columns: repeat(3, 1fr); }
}
```

## Đơn vị linh hoạt

- `rem` theo cỡ chữ gốc, `%` theo phần tử cha, `vw/vh` theo màn hình.
- Ảnh co giãn: `img { max-width: 100%; height: auto; }`.
- Hàm `clamp()` cho cỡ chữ mượt: `font-size: clamp(1.5rem, 4vw, 3rem);`.

## Kiểm tra

Mở DevTools (F12) → **Toggle device toolbar** (Ctrl+Shift+M) để xem trang ở nhiều kích thước màn hình.

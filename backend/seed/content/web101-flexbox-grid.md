## Flexbox: bố cục một chiều

Flexbox sắp xếp phần tử theo **một hàng hoặc một cột**.

```css
.thanh-menu {
  display: flex;
  justify-content: space-between; /* trục chính */
  align-items: center;            /* trục phụ */
  gap: 16px;
}
```

Thuộc tính `flex: 1` giúp một phần tử chiếm hết khoảng trống còn lại.

## CSS Grid: bố cục hai chiều

Grid chia trang thành **hàng và cột** cùng lúc, rất hợp với lưới thẻ khóa học:

```css
.luoi-khoa-hoc {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 24px;
}
```

Chỉ một dòng `repeat(auto-fill, minmax(260px, 1fr))` đã tự động đổi số cột theo độ rộng màn hình.

## Khi nào dùng cái nào?

- Thanh điều hướng, nhóm nút, căn giữa một phần tử: **Flexbox**.
- Bố cục toàn trang, lưới thẻ, dashboard: **Grid**.
- Có thể lồng nhau: trang dùng Grid, từng thẻ bên trong dùng Flexbox.

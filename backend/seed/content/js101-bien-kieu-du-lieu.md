## Khai báo biến

JavaScript hiện đại dùng `let` và `const` thay cho `var`:

```js
const PI = 3.14159;   // hằng: không gán lại được
let diem = 8;         // biến: có thể gán lại
diem = 9.5;
```

Hãy mặc định dùng `const`, chỉ chuyển sang `let` khi thật sự cần gán lại giá trị.

## Các kiểu dữ liệu

| Kiểu | Ví dụ |
| --- | --- |
| `number` | `42`, `3.14`, `NaN` |
| `string` | `'Xin chào'`, `` `Tổng: ${a + b}` `` |
| `boolean` | `true`, `false` |
| `undefined` / `null` | biến chưa có giá trị / không có giá trị |
| `object` | `{ ten: 'Mai', tuoi: 20 }`, `[1, 2, 3]` |

Dùng `typeof` để kiểm tra kiểu: `typeof 'abc' === 'string'`.

## So sánh `==` và `===`

```js
0 == '0';    // true  (tự chuyển kiểu)
0 === '0';   // false (so sánh cả kiểu)
```

Luôn ưu tiên `===` và `!==` để tránh lỗi khó phát hiện.

## Toán tử hữu ích

- `??` (nullish coalescing): `const ten = input ?? 'Khách';`
- `?.` (optional chaining): `user?.address?.city`
- Toán tử trải `...`: `const moi = { ...cu, diem: 10 };`

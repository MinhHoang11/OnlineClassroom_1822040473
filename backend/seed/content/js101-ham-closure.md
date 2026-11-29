## Ba cách viết hàm

```js
function cong(a, b) { return a + b; }        // khai báo hàm
const nhan = function (a, b) { return a * b; }; // biểu thức hàm
const binhPhuong = (x) => x * x;              // arrow function
```

Arrow function ngắn gọn và **không có `this` riêng**, rất hợp làm callback: `diem.map((d) => d * 10)`.

## Closure

Closure là hàm "nhớ" được biến ở phạm vi bên ngoài nơi nó được tạo ra, kể cả khi phạm vi đó đã kết thúc.

```js
function taoBoDem() {
  let dem = 0;
  return () => ++dem;
}
const dem = taoBoDem();
dem(); // 1
dem(); // 2
```

Biến `dem` được giữ kín bên trong, bên ngoài chỉ tăng được qua hàm trả về: đây là cách tạo **dữ liệu riêng tư** trong JavaScript.

## Hàm bậc cao với mảng

```js
const sinhVien = [
  { ten: 'An', diem: 7 },
  { ten: 'Bình', diem: 9 },
  { ten: 'Chi', diem: 5 },
];
const dat = sinhVien.filter((s) => s.diem >= 5).map((s) => s.ten);
const tb = sinhVien.reduce((tong, s) => tong + s.diem, 0) / sinhVien.length;
```

`map` biến đổi, `filter` lọc, `reduce` gộp: ba hàm này thay được phần lớn vòng lặp `for`.

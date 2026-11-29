## NumPy: tính toán trên mảng

```python
import numpy as np
diem = np.array([7.5, 8.0, 6.5, 9.0])
print(diem.mean(), diem.max(), diem.std())
print(diem * 10)          # phép toán áp dụng cho cả mảng, không cần vòng lặp
```

## Pandas: làm việc với bảng dữ liệu

`DataFrame` là bảng hai chiều có tên cột, giống một sheet Excel.

```python
import pandas as pd
df = pd.read_csv('diem_thi.csv')
df.head()                 # xem 5 dòng đầu
df.info()                 # kiểu dữ liệu, số ô trống
df.describe()             # thống kê nhanh
```

## Lọc, nhóm và sắp xếp

```python
gioi = df[df['diem_tb'] >= 8]
theo_lop = df.groupby('lop')['diem_tb'].mean().sort_values(ascending=False)
```

## Làm sạch dữ liệu

- `df.isna().sum()`: đếm ô trống từng cột.
- `df.dropna()` hoặc `df.fillna(0)`: xử lý ô trống.
- `df.drop_duplicates()`: bỏ dòng trùng.

Một quy trình phân tích chuẩn: **đọc → làm sạch → khám phá → trực quan hóa → kết luận**.

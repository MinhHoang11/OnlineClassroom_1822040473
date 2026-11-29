## Vẽ biểu đồ với Matplotlib

```python
import matplotlib.pyplot as plt

lop = ['22DTH1', '22DTH2', '22DTH3']
diem_tb = [7.2, 7.8, 6.9]

plt.bar(lop, diem_tb, color='#4f46e5')
plt.title('Điểm trung bình theo lớp')
plt.ylabel('Điểm')
plt.show()
```

## Chọn biểu đồ phù hợp

| Mục đích | Biểu đồ |
| --- | --- |
| So sánh giữa các nhóm | cột (`bar`) |
| Xu hướng theo thời gian | đường (`plot`) |
| Phân bố của một biến | histogram (`hist`) |
| Quan hệ giữa hai biến | phân tán (`scatter`) |

## Vẽ trực tiếp từ Pandas

```python
df['diem_tb'].plot(kind='hist', bins=10, title='Phân bố điểm')
```

## Nguyên tắc trình bày

- Luôn có **tiêu đề, nhãn trục và đơn vị**.
- Không dùng quá nhiều màu; tô đậm điều bạn muốn người xem chú ý.
- Trục cột nên bắt đầu từ 0 để không phóng đại chênh lệch.

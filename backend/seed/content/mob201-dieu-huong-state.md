## Điều hướng giữa các màn hình

Flutter quản lý màn hình theo **ngăn xếp (stack)**: `push` để mở màn hình mới, `pop` để quay lại.

```dart
Navigator.push(
  context,
  MaterialPageRoute(builder: (_) => ChiTietGhiChu(ghiChu: item)),
);

Navigator.pop(context, ketQua); // quay lại và trả dữ liệu
```

Với ứng dụng lớn, dùng **named routes** hoặc thư viện `go_router` để khai báo đường dẫn tập trung.

## StatefulWidget và setState

```dart
class BoDem extends StatefulWidget {
  const BoDem({super.key});
  @override
  State<BoDem> createState() => _BoDemState();
}

class _BoDemState extends State<BoDem> {
  int dem = 0;
  @override
  Widget build(BuildContext context) => ElevatedButton(
        onPressed: () => setState(() => dem++),
        child: Text('Đã bấm $dem lần'),
      );
}
```

## Khi nào cần quản lý state chung?

`setState` chỉ phù hợp với state cục bộ của một widget. Khi nhiều màn hình cùng dùng một dữ liệu (giỏ hàng, người dùng đăng nhập), hãy dùng **Provider** hoặc **Riverpod** để chia sẻ state và tự cập nhật giao diện.

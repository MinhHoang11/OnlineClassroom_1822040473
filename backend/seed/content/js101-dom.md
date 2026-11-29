## DOM là gì?

**DOM (Document Object Model)** là cây đối tượng trình duyệt dựng từ HTML. JavaScript đọc và thay đổi cây này để trang web phản hồi người dùng.

## Chọn phần tử

```js
const tieuDe = document.querySelector('h1');
const cacNut = document.querySelectorAll('.btn');
```

## Thay đổi nội dung và giao diện

```js
tieuDe.textContent = 'Danh sách việc cần làm';
tieuDe.classList.add('noi-bat');
```

## Lắng nghe sự kiện

```js
const form = document.querySelector('#form-viec');
form.addEventListener('submit', (e) => {
  e.preventDefault();                 // không tải lại trang
  const li = document.createElement('li');
  li.textContent = form.elements.viec.value;
  document.querySelector('#ds').append(li);
  form.reset();
});
```

## Ủy quyền sự kiện (event delegation)

Thay vì gắn sự kiện cho từng `li`, gắn một lần cho phần tử cha:

```js
document.querySelector('#ds').addEventListener('click', (e) => {
  if (e.target.matches('li')) e.target.classList.toggle('xong');
});
```

Cách này hoạt động cả với các phần tử được thêm sau, và tiết kiệm bộ nhớ.

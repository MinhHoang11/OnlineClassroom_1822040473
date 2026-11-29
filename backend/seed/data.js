// Dữ liệu mẫu cho hệ thống. Ngày tháng tính tương đối so với thời điểm chạy seed
// (số âm = trước hôm nay, số dương = sau hôm nay) để bản demo luôn "đang diễn ra".
export const PASSWORD = '123456';

export const categories = [
  { key: 'web', name: 'Lập trình Web', color: '#4f46e5', description: 'HTML, CSS, JavaScript, React, Node.js và các framework web hiện đại.' },
  { key: 'db', name: 'Cơ sở dữ liệu', color: '#0891b2', description: 'Thiết kế, truy vấn và quản trị cơ sở dữ liệu SQL và NoSQL.' },
  { key: 'mobile', name: 'Lập trình di động', color: '#db2777', description: 'Phát triển ứng dụng Android/iOS đa nền tảng.' },
  { key: 'data', name: 'Khoa học dữ liệu & AI', color: '#059669', description: 'Phân tích dữ liệu, học máy và trí tuệ nhân tạo.' },
  { key: 'devops', name: 'DevOps & Cloud', color: '#ea580c', description: 'Docker, CI/CD và triển khai ứng dụng lên đám mây.' },
  { key: 'soft', name: 'Kỹ năng mềm', color: '#ca8a04', description: 'Thuyết trình, làm việc nhóm và quản lý thời gian.' },
];

export const admin = { name: 'Quản trị hệ thống', email: 'admin@example.com', phone: '0900000000' };

export const teachers = [
  { key: 'lan', name: 'Nguyễn Thị Lan', email: 'giangvien@example.com', phone: '0901234567', bio: 'Giảng viên bộ môn Công nghệ phần mềm, 8 năm kinh nghiệm phát triển ứng dụng web full-stack với JavaScript, React và Node.js.' },
  { key: 'bao', name: 'Lê Quốc Bảo', email: 'gv.bao@example.com', phone: '0902345678', bio: 'Chuyên gia cơ sở dữ liệu và phân tích dữ liệu; từng làm Data Engineer cho các hệ thống thương mại điện tử.' },
  { key: 'tuan', name: 'Phạm Minh Tuấn', email: 'gv.tuan@example.com', phone: '0903456789', bio: 'Kỹ sư phần mềm mobile và DevOps, giảng dạy Flutter, Docker và quy trình CI/CD.' },
];

export const students = [
  { key: 'mai', name: 'Trần Thị Mai', email: 'sinhvien@example.com', phone: '0911111111', joined: -95 },
  { key: 'nam', name: 'Lê Hoàng Nam', email: 'sv.nam@example.com', phone: '0912222222', joined: -90 },
  { key: 'khoa', name: 'Nguyễn Văn Khoa', email: 'sv.khoa@example.com', joined: -88 },
  { key: 'hanh', name: 'Võ Thị Hạnh', email: 'sv.hanh@example.com', joined: -86 },
  { key: 'huy', name: 'Đặng Quốc Huy', email: 'sv.huy@example.com', joined: -60 },
  { key: 'anh', name: 'Bùi Ngọc Anh', email: 'sv.anh@example.com', joined: -58 },
  { key: 'giabao', name: 'Huỳnh Gia Bảo', email: 'sv.giabao@example.com', joined: -40 },
  { key: 'trang', name: 'Phạm Thu Trang', email: 'sv.trang@example.com', joined: -35, locked: 'Chia sẻ tài khoản cho người khác sử dụng' },
];

const yt = (id) => `https://www.youtube.com/watch?v=${id}`;

export const courses = [
  {
    key: 'web301', code: 'WEB301', category: 'web', teacher: 'lan', level: 'intermediate', status: 'open', maxStudents: 60, start: -84, end: 35, created: -100,
    title: 'Phát triển ứng dụng Web với MERN Stack',
    summary: 'Xây dựng ứng dụng web full-stack hoàn chỉnh với MongoDB, Express.js, React và Node.js — từ thiết kế API đến triển khai.',
    description:
      'Khóa học hướng dẫn bạn xây dựng một ứng dụng web full-stack hoàn chỉnh bằng bộ công nghệ MERN. Bạn sẽ thiết kế cơ sở dữ liệu với Mongoose, xây dựng RESTful API bằng Express.js, xác thực người dùng bằng JWT và phát triển giao diện React hiện đại với Hooks và Redux Toolkit.\n\n' +
      'Mỗi tuần gồm video bài giảng, tài liệu PDF và bài đọc ngắn. Cuối khóa, sinh viên thực hiện đồ án nhóm: một ứng dụng MERN có phân quyền, tải tệp và giao diện responsive.',
    outcomes: [
      'Thiết kế RESTful API với Express.js, tách lớp Routes – Controllers – Models',
      'Mô hình hóa dữ liệu MongoDB bằng Mongoose: schema, validation, populate',
      'Xác thực bằng JWT và phân quyền theo vai trò',
      'Xây dựng giao diện React với Hooks và quản lý state bằng Redux Toolkit',
      'Tải tệp lên server, xử lý lỗi tập trung và viết kiểm thử API',
    ],
    lessons: [
      { type: 'video', title: 'MERN Stack là gì? Tổng quan khóa học', videoUrl: yt('98BzS5Oz5E4'), duration: 15, description: 'Giới thiệu 4 thành phần của MERN và lộ trình khóa học.' },
      { type: 'pdf', title: 'Bài 1 – Kiến trúc ứng dụng MERN', file: 'web301-bai1-kien-truc-mern.pdf', name: 'WEB301_Bai1_Kien-truc-ung-dung-MERN.pdf', duration: 30, description: 'Kiến trúc 3 tầng và hành trình của một yêu cầu HTTP.' },
      { type: 'reading', title: 'Bài 2 – Khởi tạo dự án Node.js + Express', content: 'web301-khoi-tao-du-an.md', duration: 20, description: 'Cấu trúc thư mục chuẩn và ứng dụng Express đầu tiên.' },
      { type: 'video', title: 'Node.js & Express.js – Khóa học đầy đủ', videoUrl: yt('Oe421EPjeBE'), duration: 90, description: 'Video tham khảo: Node.js, Express, middleware và REST API.' },
      { type: 'pdf', title: 'Bài 3 – Mongoose: Schema, Model và Validation', file: 'web301-bai3-mongoose.pdf', name: 'WEB301_Bai3_Mongoose.pdf', duration: 35 },
      { type: 'reading', title: 'Bài 4 – Xác thực JWT và phân quyền theo vai trò', content: 'web301-jwt.md', duration: 25 },
      { type: 'video', title: 'React cho người mới bắt đầu', videoUrl: yt('SqcY0GlETPk'), duration: 80, description: 'Component, props, state và xử lý sự kiện.' },
      { type: 'video', title: '10 React Hooks quan trọng', videoUrl: yt('TNhaISOUy6Q'), duration: 15 },
      { type: 'pdf', title: 'Bài 5 – Quản lý state với Redux Toolkit', file: 'web301-bai5-redux-toolkit.pdf', name: 'WEB301_Bai5_Redux-Toolkit.pdf', duration: 30 },
    ],
    assignments: [
      {
        key: 'bt1', title: 'Bài tập 1: Xây dựng REST API quản lý sách', due: -10, created: -24, maxScore: 10, submissionType: 'both', allowLate: true,
        attachment: 'web301-de-bai-01-rest-api.pdf', attachmentName: 'De-bai-01_REST-API-quan-ly-sach.pdf',
        description:
          'Xây dựng RESTful API quản lý sách bằng Node.js, Express và MongoDB (Mongoose).\n\n' +
          '- Đủ 5 endpoint CRUD: GET (danh sách, chi tiết), POST, PUT, DELETE.\n- Schema có validation và thông báo lỗi tiếng Việt.\n- Middleware xử lý lỗi tập trung (400, 404, 500).\n- Có tìm kiếm theo tên và phân trang.\n\n' +
          'Xem chi tiết tiêu chí chấm trong tệp đề bài đính kèm. Nộp tệp .zip (không kèm node_modules) hoặc báo cáo PDF.',
      },
      {
        key: 'bt2', title: 'Bài tập 2: Giao diện React cho ứng dụng quản lý sách', due: 5, created: -6, maxScore: 10, submissionType: 'both', allowLate: true,
        description:
          'Xây dựng giao diện React (Vite) kết nối với API của Bài tập 1.\n\n' +
          '- Trang danh sách có tìm kiếm, phân trang.\n- Form thêm/sửa sách có kiểm tra dữ liệu.\n- Dùng Hooks (useState, useEffect) và React Router.\n- Giao diện responsive (Tailwind CSS, Bootstrap hoặc MUI).',
      },
      {
        key: 'bt3', title: 'Đồ án: Ứng dụng MERN hoàn chỉnh có phân quyền', due: 25, created: -2, maxScore: 10, submissionType: 'file', allowLate: false,
        description:
          'Đồ án cuối khóa: xây dựng một ứng dụng MERN hoàn chỉnh (tự chọn đề tài) có đăng ký/đăng nhập JWT, ít nhất 2 vai trò, tải tệp lên và giao diện responsive.\n\n' +
          'Nộp một tệp .zip gồm mã nguồn (không kèm node_modules, .env) và báo cáo PDF. Không nhận bài nộp trễ.',
      },
    ],
  },
  {
    key: 'js101', code: 'JS101', category: 'web', teacher: 'lan', level: 'beginner', status: 'open', maxStudents: 0, start: -120, end: 60, created: -130,
    title: 'JavaScript từ cơ bản đến nâng cao',
    summary: 'Nắm vững JavaScript hiện đại (ES6+): biến, hàm, closure, bất đồng bộ và thao tác DOM — nền tảng cho mọi framework.',
    description:
      'Khóa học dành cho người mới bắt đầu muốn nắm chắc JavaScript trước khi học React hay Node.js. Nội dung đi từ cú pháp cơ bản đến các khái niệm quan trọng như closure, Promise, async/await và thao tác DOM.\n\n' +
      'Sau mỗi phần đều có bài tập thực hành ngắn để củng cố kiến thức.',
    outcomes: ['Sử dụng thành thạo cú pháp ES6+', 'Hiểu closure, phạm vi biến và hàm bậc cao', 'Lập trình bất đồng bộ với Promise và async/await', 'Thao tác DOM và xử lý sự kiện'],
    lessons: [
      { type: 'video', title: 'JavaScript cho người mới bắt đầu', videoUrl: yt('W6NZfCO5SIk'), duration: 50 },
      { type: 'reading', title: 'Biến, kiểu dữ liệu và toán tử', content: 'js101-bien-kieu-du-lieu.md', duration: 15 },
      { type: 'reading', title: 'Hàm, closure và arrow function', content: 'js101-ham-closure.md', duration: 20 },
      { type: 'video', title: 'Khóa học JavaScript đầy đủ', videoUrl: yt('PkZNo7MFNFg'), duration: 120 },
      { type: 'pdf', title: 'Lập trình bất đồng bộ: Callback, Promise, async/await', file: 'js101-bat-dong-bo.pdf', name: 'JS101_Lap-trinh-bat-dong-bo.pdf', duration: 30 },
      { type: 'reading', title: 'DOM và xử lý sự kiện', content: 'js101-dom.md', duration: 20 },
    ],
    assignments: [
      { key: 'bt1', title: 'Xử lý mảng với map, filter, reduce', due: -30, created: -45, maxScore: 10, submissionType: 'text', allowLate: true,
        description: 'Cho mảng sinh viên gồm tên và điểm. Viết code (dán vào ô bài làm):\n\n1. Lọc sinh viên đạt (điểm ≥ 5).\n2. Tính điểm trung bình cả lớp bằng reduce.\n3. Tạo mảng chuỗi "Tên - Xếp loại" bằng map.' },
      { key: 'bt2', title: 'Mini project: Ứng dụng To-do list với DOM', due: -15, created: -28, maxScore: 10, submissionType: 'both', allowLate: true,
        description: 'Xây dựng trang To-do list bằng HTML, CSS và JavaScript thuần: thêm, đánh dấu hoàn thành, xóa công việc và lưu vào localStorage.' },
    ],
  },
  {
    key: 'web101', code: 'WEB101', category: 'web', teacher: 'lan', level: 'beginner', status: 'open', maxStudents: 80, start: -60, end: 45, created: -70,
    title: 'Thiết kế giao diện Web với HTML5 và CSS3',
    summary: 'Học cách dựng trang web đẹp, chuẩn ngữ nghĩa và responsive với HTML5, CSS3, Flexbox và Grid.',
    description: 'Khóa học nền tảng về xây dựng giao diện web: cấu trúc HTML5 ngữ nghĩa, định dạng bằng CSS3, bố cục Flexbox và CSS Grid, thiết kế responsive cho mọi kích thước màn hình.',
    outcomes: ['Viết HTML5 đúng ngữ nghĩa', 'Bố cục trang với Flexbox và CSS Grid', 'Thiết kế responsive theo hướng mobile-first'],
    lessons: [
      { type: 'video', title: 'HTML cho người mới bắt đầu', videoUrl: yt('qz0aGYrrlhU'), duration: 60 },
      { type: 'video', title: 'CSS từ con số 0', videoUrl: yt('1Rs2ND1ryYc'), duration: 120 },
      { type: 'reading', title: 'Bố cục với Flexbox và CSS Grid', content: 'web101-flexbox-grid.md', duration: 20 },
      { type: 'reading', title: 'Thiết kế responsive với media query', content: 'web101-responsive.md', duration: 15 },
    ],
    assignments: [
      { key: 'bt1', title: 'Landing page responsive', due: -20, created: -35, maxScore: 10, submissionType: 'both', allowLate: true,
        description: 'Thiết kế một landing page giới thiệu bản thân hoặc một sản phẩm, hiển thị tốt trên điện thoại và máy tính. Nộp link GitHub Pages hoặc tệp .zip.' },
    ],
  },
  {
    key: 'db202', code: 'DB202', category: 'db', teacher: 'bao', level: 'intermediate', status: 'open', maxStudents: 50, start: -70, end: 40, created: -80,
    title: 'Thiết kế Cơ sở dữ liệu NoSQL với MongoDB',
    summary: 'Mô hình hóa dữ liệu, aggregation pipeline và tối ưu truy vấn với index trong MongoDB.',
    description: 'Khóa học đi sâu vào cách thiết kế lược đồ cho MongoDB: khi nào nhúng, khi nào tham chiếu, viết aggregation pipeline để thống kê và dùng index để tăng tốc truy vấn. Các ví dụ bám sát hệ thống thực tế như bán hàng, lớp học trực tuyến.',
    outcomes: ['Chọn đúng giữa embed và reference', 'Viết aggregation pipeline thống kê dữ liệu', 'Tạo và kiểm tra index với explain()'],
    lessons: [
      { type: 'video', title: 'MongoDB Crash Course', videoUrl: yt('ofme2o29ngU'), duration: 30 },
      { type: 'video', title: 'Học MongoDB trong 1 giờ', videoUrl: yt('c2M-rlkkT5o'), duration: 60 },
      { type: 'pdf', title: 'Mô hình hóa dữ liệu: Embed hay Reference?', file: 'db202-mo-hinh-hoa-du-lieu.pdf', name: 'DB202_Mo-hinh-hoa-du-lieu.pdf', duration: 30 },
      { type: 'reading', title: 'Aggregation Pipeline', content: 'db202-aggregation.md', duration: 25 },
      { type: 'reading', title: 'Index và tối ưu truy vấn', content: 'db202-index.md', duration: 20 },
    ],
    assignments: [
      { key: 'bt1', title: 'Thiết kế lược đồ cho hệ thống bán hàng', due: 3, created: -9, maxScore: 10, submissionType: 'both', allowLate: true,
        description: 'Thiết kế các collection cho hệ thống bán hàng (khách hàng, sản phẩm, danh mục, đơn hàng). Giải thích lựa chọn embed/reference và đề xuất index. Nộp báo cáo PDF.' },
    ],
  },
  {
    key: 'db101', code: 'DB101', category: 'db', teacher: 'bao', level: 'beginner', status: 'open', maxStudents: 0, start: -90, end: 20, created: -100,
    title: 'SQL và Hệ quản trị CSDL quan hệ',
    summary: 'Nền tảng cơ sở dữ liệu quan hệ: thiết kế bảng, chuẩn hóa và viết truy vấn SQL từ cơ bản đến nâng cao.',
    description: 'Khóa học giúp bạn hiểu mô hình quan hệ, thiết kế bảng chuẩn hóa và viết truy vấn SQL: SELECT, JOIN, GROUP BY, truy vấn con. Phù hợp cho sinh viên năm 2 trở lên.',
    outcomes: ['Viết truy vấn SELECT, JOIN, GROUP BY', 'Chuẩn hóa dữ liệu đến 3NF', 'Thiết kế CSDL cho bài toán thực tế'],
    lessons: [
      { type: 'video', title: 'SQL – Khóa học CSDL đầy đủ', videoUrl: yt('HXV3zeQKqGY'), duration: 120 },
      { type: 'video', title: 'Thiết kế cơ sở dữ liệu cho người mới', videoUrl: yt('ztHopE5Wnpc'), duration: 90 },
      { type: 'pdf', title: 'Các câu lệnh SQL cơ bản', file: 'db101-cau-lenh-sql.pdf', name: 'DB101_Cac-cau-lenh-SQL.pdf', duration: 25 },
      { type: 'reading', title: 'Chuẩn hóa dữ liệu: 1NF, 2NF, 3NF', content: 'db101-chuan-hoa.md', duration: 20 },
    ],
    assignments: [
      { key: 'bt1', title: 'Truy vấn SQL trên CSDL QuanLyBanHang', due: -5, created: -19, maxScore: 10, submissionType: 'text', allowLate: true,
        description: 'Viết 5 câu truy vấn: (1) khách hàng mua nhiều nhất, (2) doanh thu theo tháng, (3) sản phẩm chưa bán được, (4) top 3 danh mục theo doanh thu, (5) đơn hàng có tổng tiền lớn hơn trung bình.' },
    ],
  },
  {
    key: 'ds101', code: 'DS101', category: 'data', teacher: 'bao', level: 'beginner', status: 'open', maxStudents: 40, start: -45, end: 60, created: -50,
    title: 'Phân tích dữ liệu với Python',
    summary: 'Làm quen Python, NumPy, Pandas và Matplotlib để làm sạch, phân tích và trực quan hóa dữ liệu thực tế.',
    description: 'Khóa học nhập môn khoa học dữ liệu: lập trình Python căn bản, xử lý bảng dữ liệu với Pandas, tính toán với NumPy và trực quan hóa bằng Matplotlib. Dự án cuối khóa phân tích một bộ dữ liệu điểm thi.',
    outcomes: ['Lập trình Python căn bản', 'Làm sạch và phân tích dữ liệu với Pandas', 'Trực quan hóa dữ liệu bằng Matplotlib'],
    lessons: [
      { type: 'video', title: 'Python cho người mới bắt đầu', videoUrl: yt('rfscVS0vtbw'), duration: 120 },
      { type: 'video', title: 'Phân tích dữ liệu với Python', videoUrl: yt('r-uOLxNrNk8'), duration: 120 },
      { type: 'reading', title: 'NumPy và Pandas căn bản', content: 'ds101-numpy-pandas.md', duration: 25 },
      { type: 'reading', title: 'Trực quan hóa dữ liệu với Matplotlib', content: 'ds101-matplotlib.md', duration: 20 },
    ],
    assignments: [
      { key: 'bt1', title: 'Phân tích bộ dữ liệu điểm thi', due: 12, created: -3, maxScore: 10, submissionType: 'file', allowLate: true,
        description: 'Dùng Pandas đọc tệp diem_thi.csv, làm sạch dữ liệu, tính thống kê theo lớp và vẽ ít nhất 2 biểu đồ. Nộp tệp notebook (.ipynb nén .zip) hoặc báo cáo PDF.' },
    ],
  },
  {
    key: 'mob201', code: 'MOB201', category: 'mobile', teacher: 'tuan', level: 'intermediate', status: 'open', maxStudents: 45, start: -50, end: 50, created: -60,
    title: 'Lập trình di động đa nền tảng với Flutter',
    summary: 'Xây dựng ứng dụng Android và iOS từ một mã nguồn với Flutter và Dart.',
    description: 'Khóa học hướng dẫn phát triển ứng dụng di động đa nền tảng với Flutter: widget, bố cục, điều hướng, quản lý state và gọi API REST. Sinh viên hoàn thành một ứng dụng ghi chú có lưu trữ cục bộ.',
    outcomes: ['Xây dựng giao diện bằng widget', 'Điều hướng nhiều màn hình', 'Quản lý state với Provider', 'Gọi REST API từ ứng dụng di động'],
    lessons: [
      { type: 'video', title: 'Flutter #1 – Giới thiệu và cài đặt', videoUrl: yt('1ukSR1GRtMU'), duration: 10 },
      { type: 'pdf', title: 'Widget, State và Layout trong Flutter', file: 'mob201-flutter-widget.pdf', name: 'MOB201_Widget-State-Layout.pdf', duration: 30 },
      { type: 'video', title: 'Flutter Crash Course', videoUrl: yt('x0uinJvhNxI'), duration: 90 },
      { type: 'reading', title: 'Điều hướng và quản lý state', content: 'mob201-dieu-huong-state.md', duration: 20 },
      { type: 'video', title: 'Khóa học Flutter đầy đủ', videoUrl: yt('VPvVD8t02U8'), duration: 120 },
    ],
    assignments: [
      { key: 'bt1', title: 'Ứng dụng ghi chú với Flutter', due: 9, created: -7, maxScore: 10, submissionType: 'both', allowLate: true,
        description: 'Xây dựng ứng dụng ghi chú: danh sách, thêm, sửa, xóa, tìm kiếm ghi chú; lưu dữ liệu cục bộ. Nộp mã nguồn (.zip) kèm ảnh chụp màn hình.' },
    ],
  },
  {
    key: 'dev201', code: 'DEV201', category: 'devops', teacher: 'tuan', level: 'intermediate', status: 'open', maxStudents: 40, start: -40, end: 30, created: -45,
    title: 'Docker và CI/CD cho lập trình viên',
    summary: 'Đóng gói ứng dụng bằng Docker, chạy nhiều dịch vụ với Docker Compose và tự động kiểm thử với GitHub Actions.',
    description: 'Khóa học thực hành DevOps cho lập trình viên: viết Dockerfile, tối ưu image, chạy hệ thống MERN bằng Docker Compose và xây dựng pipeline CI/CD với GitHub Actions.',
    outcomes: ['Viết Dockerfile tối ưu', 'Chạy nhiều container bằng Docker Compose', 'Thiết lập CI với GitHub Actions'],
    lessons: [
      { type: 'video', title: 'Docker cho người mới bắt đầu', videoUrl: yt('pTFZFxd4hOI'), duration: 60 },
      { type: 'reading', title: 'Viết Dockerfile cho ứng dụng Node.js', content: 'dev201-dockerfile.md', duration: 20 },
      { type: 'reading', title: 'Docker Compose: chạy MERN bằng một lệnh', content: 'dev201-compose.md', duration: 20 },
      { type: 'reading', title: 'GitHub Actions cơ bản', content: 'dev201-github-actions.md', duration: 20 },
    ],
    assignments: [
      { key: 'bt1', title: 'Docker hóa ứng dụng MERN', due: -3, created: -16, maxScore: 10, submissionType: 'both', allowLate: true,
        description: 'Viết Dockerfile cho backend, frontend và file docker-compose.yml chạy toàn bộ hệ thống (kèm MongoDB). Nộp link repository và ảnh chụp các container đang chạy.' },
    ],
  },
  {
    key: 'skl101', code: 'SKL101', category: 'soft', teacher: 'tuan', level: 'beginner', status: 'closed', maxStudents: 100, start: -150, end: -20, created: -160,
    title: 'Kỹ năng thuyết trình và làm việc nhóm',
    summary: 'Rèn luyện kỹ năng trình bày ý tưởng và phối hợp làm việc nhóm hiệu quả theo Scrum.',
    description: 'Khóa học kỹ năng mềm giúp sinh viên tự tin thuyết trình đồ án và làm việc nhóm hiệu quả. Khóa học đã kết thúc đợt ghi danh.',
    outcomes: ['Xây dựng bài thuyết trình 3 phần', 'Làm việc nhóm theo Scrum'],
    lessons: [
      { type: 'reading', title: 'Cấu trúc một bài thuyết trình hiệu quả', content: 'skl101-thuyet-trinh.md', duration: 15 },
      { type: 'reading', title: 'Làm việc nhóm với Scrum', content: 'skl101-lam-viec-nhom.md', duration: 15 },
    ],
    assignments: [],
  },
  {
    key: 'sec301', code: 'SEC301', category: 'web', teacher: 'lan', level: 'advanced', status: 'draft', maxStudents: 40, start: 20, end: 110, created: -4,
    title: 'Bảo mật ứng dụng Web (OWASP Top 10)',
    summary: 'Nhận diện và phòng chống các lỗ hổng phổ biến trong ứng dụng web theo OWASP Top 10.',
    description: 'Khóa học đang được biên soạn: phân tích các lỗ hổng phổ biến như Broken Access Control, Injection, XSS, CSRF và cách phòng chống trong ứng dụng Node.js/React.',
    outcomes: ['Hiểu OWASP Top 10', 'Kiểm tra và vá lỗ hổng trong ứng dụng MERN'],
    lessons: [{ type: 'reading', title: 'OWASP Top 10 – Tổng quan', content: 'sec301-owasp.md', duration: 20 }],
    assignments: [],
  },
];

// Ghi danh: done = số bài học đầu tiên đã hoàn thành; joined/last = số ngày tương đối
export const enrollments = [
  { student: 'mai', course: 'web301', done: 5, joined: -80, last: -0.05 },
  { student: 'mai', course: 'js101', done: 6, joined: -110, last: -9 },
  { student: 'mai', course: 'db202', done: 2, joined: -60, last: -2 },
  { student: 'mai', course: 'mob201', done: 0, joined: -6, last: -5 },
  { student: 'nam', course: 'web301', done: 3, joined: -78, last: -1 },
  { student: 'nam', course: 'db101', done: 4, joined: -85, last: -6 },
  { student: 'nam', course: 'ds101', done: 1, joined: -30, last: -3 },
  { student: 'khoa', course: 'web301', done: 7, joined: -79, last: -0.5 },
  { student: 'khoa', course: 'db202', done: 3, joined: -58, last: -4 },
  { student: 'khoa', course: 'dev201', done: 2, joined: -35, last: -7 },
  { student: 'hanh', course: 'web301', done: 9, joined: -81, last: -0.3 },
  { student: 'hanh', course: 'web101', done: 4, joined: -55, last: -18 },
  { student: 'hanh', course: 'js101', done: 3, joined: -100, last: -40 },
  { student: 'huy', course: 'web301', done: 1, joined: -50, last: -20 },
  { student: 'huy', course: 'mob201', done: 2, joined: -45, last: -10 },
  { student: 'huy', course: 'dev201', done: 0, joined: -12, last: -12 },
  { student: 'anh', course: 'web301', done: 4, joined: -52, last: -2 },
  { student: 'anh', course: 'js101', done: 6, joined: -57, last: -14 },
  { student: 'anh', course: 'ds101', done: 2, joined: -25, last: -1 },
  { student: 'giabao', course: 'mob201', done: 3, joined: -38, last: -1 },
  { student: 'giabao', course: 'dev201', done: 4, joined: -36, last: -4 },
  { student: 'giabao', course: 'db101', done: 1, joined: -30, last: -8 },
  { student: 'trang', course: 'js101', done: 2, joined: -34, last: -25 },
  { student: 'trang', course: 'web301', done: 0, joined: -33, last: -33 },
];

// Bài nộp: at = ngày nộp (tương đối); score có giá trị = đã chấm
export const submissions = [
  { student: 'mai', course: 'web301', assignment: 'bt1', at: -12, file: 'bai-lam-bt1-tran-thi-mai.pdf', name: 'BaiTap1_TranThiMai.pdf',
    text: 'Em nộp báo cáo PDF kèm kết quả kiểm thử. Mã nguồn gồm đủ 5 endpoint CRUD, có tìm kiếm và phân trang.',
    score: 9, graded: -8, feedback: 'Bài làm tốt, cấu trúc rõ ràng và xử lý lỗi đầy đủ. Nên bổ sung kiểm thử cho phần phân trang.' },
  { student: 'nam', course: 'web301', assignment: 'bt1', at: -8, file: 'bai-lam-bt1-le-hoang-nam.pdf', name: 'BaiTap1_LeHoangNam.pdf',
    text: 'Em xin lỗi cô vì nộp trễ 2 ngày. Phần phân trang em đang hoàn thiện ạ.' },
  { student: 'khoa', course: 'web301', assignment: 'bt1', at: -11,
    text: 'API gồm 5 endpoint CRUD với Express 5 + Mongoose. Em đã kiểm thử bằng Postman, ảnh chụp để trong thư mục docs của repo.',
    score: 7.5, graded: -8, feedback: 'Đủ chức năng CRUD nhưng thiếu validation cho giá và tồn kho, chưa có phân trang.' },
  { student: 'hanh', course: 'web301', assignment: 'bt1', at: -13,
    text: 'Em đã hoàn thành đầy đủ yêu cầu, có thêm middleware ghi log và tài liệu API trong README.',
    score: 9.5, graded: -9, feedback: 'Rất tốt! README rõ ràng, xử lý lỗi chuẩn. Tiếp tục phát huy.' },
  { student: 'anh', course: 'web301', assignment: 'bt1', at: -10.2,
    text: 'Bài làm của em: API quản lý sách có CRUD, tìm kiếm theo tên sách và tác giả. Em gửi kèm mô tả các endpoint trong README.' },
  { student: 'hanh', course: 'web301', assignment: 'bt2', at: -1, text: 'Giao diện React dùng Vite + Tailwind, có trang danh sách, tìm kiếm, phân trang và form thêm/sửa sách.' },
  { student: 'khoa', course: 'web301', assignment: 'bt2', at: -0.4, text: 'Em dùng React Router và Bootstrap, đã kết nối với API bài 1. Phần sửa sách còn lỗi nhỏ khi tải lại trang.' },
  { student: 'mai', course: 'js101', assignment: 'bt1', at: -32,
    text: "const dat = sv.filter((s) => s.diem >= 5);\nconst tb = sv.reduce((t, s) => t + s.diem, 0) / sv.length;\nconst xepLoai = sv.map((s) => `${s.ten} - ${s.diem >= 8 ? 'Giỏi' : s.diem >= 6.5 ? 'Khá' : 'Trung bình'}`);",
    score: 10, graded: -29, feedback: 'Xuất sắc, code gọn và đúng.' },
  { student: 'anh', course: 'js101', assignment: 'bt1', at: -31, text: 'const dat = sv.filter(s => s.diem >= 5);\nconst tb = sv.reduce((a, b) => a + b.diem, 0) / sv.length;', score: 8, graded: -29, feedback: 'Thiếu câu 3 (map xếp loại).' },
  { student: 'hanh', course: 'js101', assignment: 'bt1', at: -33, text: 'Em làm đủ 3 câu, có xử lý mảng rỗng khi tính trung bình.', score: 9, graded: -29, feedback: 'Tốt, có xử lý trường hợp đặc biệt.' },
  { student: 'trang', course: 'js101', assignment: 'bt1', at: -28, text: 'Em làm câu 1 và câu 2.', score: 6.5, graded: -26, feedback: 'Nộp trễ và thiếu câu 3.' },
  { student: 'mai', course: 'js101', assignment: 'bt2', at: -16, text: 'Ứng dụng To-do có thêm, đánh dấu hoàn thành, xóa và lưu localStorage. Em có thêm lọc theo trạng thái.', score: 8.5, graded: -12, feedback: 'Chức năng đủ, giao diện cần chăm chút thêm.' },
  { student: 'anh', course: 'js101', assignment: 'bt2', at: -15.5, text: 'To-do list với HTML/CSS/JS thuần, có kéo thả để sắp xếp công việc.', score: 9, graded: -12, feedback: 'Tính năng kéo thả rất hay!' },
  { student: 'hanh', course: 'web101', assignment: 'bt1', at: -21, text: 'Landing page giới thiệu quán cà phê, responsive 3 kích thước màn hình.', score: 9, graded: -17, feedback: 'Bố cục đẹp, responsive tốt.' },
  { student: 'mai', course: 'db202', assignment: 'bt1', at: -2, file: 'bai-lam-db202-tran-thi-mai.pdf', name: 'ThietKeLuocDo_BanHang_TranThiMai.pdf', text: 'Em gửi báo cáo thiết kế lược đồ, có giải thích lựa chọn embed/reference và index.' },
  { student: 'nam', course: 'db101', assignment: 'bt1', at: -6, text: 'SELECT TOP 1 kh.HoTen, COUNT(*) AS SoDon FROM KhachHang kh JOIN DonHang dh ON dh.MaKH = kh.MaKH GROUP BY kh.HoTen ORDER BY SoDon DESC;\n-- các câu 2-5 em trình bày bên dưới...', score: 8, graded: -3, feedback: 'Đúng 4/5 câu, câu 5 cần dùng truy vấn con.' },
  { student: 'giabao', course: 'db101', assignment: 'bt1', at: -4, text: 'Em viết đủ 5 câu truy vấn trên SQL Server, có kèm kết quả chạy.' },
  { student: 'giabao', course: 'mob201', assignment: 'bt1', at: -1, text: 'Ứng dụng ghi chú dùng Provider + sqflite. Em đã quay video demo và để link trong README.' },
  { student: 'giabao', course: 'dev201', assignment: 'bt1', at: -4, text: 'docker compose up -d chạy được 3 container: mongo, api, web. Ảnh chụp trong thư mục docs.', score: 9, graded: -2, feedback: 'Tốt. Nên dùng multi-stage build cho frontend.' },
];

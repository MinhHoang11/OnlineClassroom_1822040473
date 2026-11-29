// Khung trang đăng nhập / đăng ký: bên trái giới thiệu, bên phải biểu mẫu
import { ArrowLeft, BookOpenCheck, ChartLine, CloudUpload, Quote } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { Logo, ThemeToggle } from '../../components/layout/common';

const POINTS = [
  { icon: BookOpenCheck, title: 'Học theo lộ trình', text: 'Video, PDF và bài đọc được sắp xếp theo từng bài.' },
  { icon: CloudUpload, title: 'Nộp bài trực tuyến', text: 'Tải tệp hoặc nhập bài làm, biết ngay hạn nộp.' },
  { icon: ChartLine, title: 'Theo dõi tiến độ', text: 'Xem điểm, nhận xét và phần trăm hoàn thành.' },
];

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-linear-to-br from-brand-700 via-violet-700 to-fuchsia-700 p-12 text-white lg:flex lg:flex-col">
        <div className="absolute inset-0 bg-dots opacity-20" />
        <div className="absolute -left-24 top-1/4 size-96 rounded-full bg-white/10 blur-2xl animate-blob" />
        <div className="absolute -bottom-32 -right-16 size-[28rem] rounded-full bg-fuchsia-400/20 blur-3xl animate-blob [animation-delay:-9s]" />
        <Logo light className="relative" />
        <div className="relative my-auto max-w-lg py-12">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white xl:text-5xl">
            Học thông minh hơn,
            <br />
            <span className="bg-linear-to-r from-white via-fuchsia-100 to-amber-200 bg-clip-text text-transparent">tiến bộ mỗi ngày.</span>
          </h1>
          <p className="mt-4 text-lg text-white/75">Mọi lớp học, tài liệu và bài tập của bạn ở cùng một nơi.</p>
          <div className="mt-10 space-y-4">
            {POINTS.map((p, i) => (
              <div key={p.title} className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md animate-fade-up" style={{ animationDelay: `${150 + i * 120}ms` }}>
                <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/15">
                  <p.icon className="size-6" />
                </div>
                <div>
                  <p className="font-bold">{p.title}</p>
                  <p className="text-sm text-white/70">{p.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative flex items-start gap-3 rounded-2xl bg-black/15 p-5 text-sm text-white/80 backdrop-blur">
          <Quote className="size-5 shrink-0 text-white/60" />
          <p>Giáo dục không phải là đổ đầy một cái thùng, mà là thắp sáng một ngọn lửa.</p>
        </div>
      </div>

      <div className="relative flex flex-col">
        <div className="flex items-center justify-between p-5 sm:p-8">
          <Link to="/" className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white">
            <ArrowLeft className="size-4" /> Trang chủ
          </Link>
          <Logo compact className="lg:hidden" />
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <div className="w-full max-w-md animate-fade-up">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}

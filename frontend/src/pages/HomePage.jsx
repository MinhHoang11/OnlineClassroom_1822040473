// Trang chủ (landing page)
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  CircleCheck,
  ClipboardCheck,
  Compass,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  Trophy,
  TrendingUp,
  UserPlus,
  UsersRound,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { courseApi, statsApi } from '../api';
import { CourseCard, CourseCardSkeleton, CourseCover, categoryIcon } from '../components/course';
import { Avatar, Button, ProgressRing } from '../components/ui';
import { useAsync, useTitle } from '../hooks';
import { cn } from '../utils/cn';
import { HOME_BY_ROLE } from '../utils/constants';
import { formatNumber } from '../utils/format';

function AnimatedNumber({ value = 0, duration = 1200 }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - start) / duration);
      setN(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return formatNumber(n);
}

function HeroVisual({ course }) {
  const lessons = ['Kiến trúc ứng dụng MERN', 'Khởi tạo dự án Express', 'Mongoose: Schema & Model'];
  return (
    <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
      <div className="absolute inset-6 -z-10 rounded-[2.5rem] bg-linear-to-br from-brand-500/30 via-violet-500/20 to-fuchsia-500/30 blur-2xl" />
      <div className="glass relative rounded-[2rem] border p-4 shadow-2xl shadow-brand-900/10 animate-fade-up [animation-delay:150ms]">
        <CourseCover course={course || { code: 'WEB301', category: { color: '#4f46e5', slug: 'lap-trinh-web' } }} className="aspect-[16/8] rounded-3xl" large />
        <div className="p-3 pt-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">Đang học</p>
              <h3 className="mt-1 line-clamp-2 text-lg font-bold leading-snug">{course?.title || 'Phát triển ứng dụng Web với MERN Stack'}</h3>
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                <Avatar name={course?.teacher?.name || 'Giảng viên'} size="xs" />
                {course?.teacher?.name || 'Giảng viên'} · {course?.lessonCount ?? 9} bài học
              </div>
            </div>
            <ProgressRing value={56} size={68} stroke={7} />
          </div>
          <div className="mt-4 space-y-2">
            {lessons.map((l, i) => (
              <div key={l} className="flex items-center gap-3 rounded-2xl bg-white/80 px-3 py-2.5 text-sm dark:bg-white/5">
                <CircleCheck className={cn('size-5', i < 2 ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600')} />
                <span className={cn('flex-1 font-medium', i < 2 ? 'text-slate-500 line-through decoration-slate-300' : 'text-slate-800 dark:text-slate-200')}>{l}</span>
                {i === 2 && <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">Tiếp theo</span>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass absolute -right-3 -top-6 hidden w-60 rounded-2xl border p-3.5 shadow-xl animate-float sm:block lg:-right-8">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-linear-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-orange-500/30">
            <ClipboardCheck className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-500">Bài tập mới</p>
            <p className="truncate text-sm font-bold text-slate-900 dark:text-white">Giao diện React</p>
          </div>
        </div>
        <div className="mt-2.5 rounded-xl bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">⏰ Còn 5 ngày để nộp bài</div>
      </div>

      <div className="glass absolute -bottom-16 -left-4 hidden rounded-2xl border p-3.5 shadow-xl animate-float-slow sm:block lg:-left-10">
        <div className="flex items-center gap-3">
          <div className="grid size-12 place-items-center rounded-2xl bg-linear-to-br from-emerald-400 to-teal-500 text-white shadow-lg shadow-emerald-500/30">
            <Trophy className="size-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Điểm bài tập 1</p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
              9,5<span className="text-sm font-semibold text-slate-400">/10</span>
            </p>
          </div>
          <span className="ml-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">Xuất sắc</span>
        </div>
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: ShieldCheck, title: 'Bảo mật với JWT', text: 'Đăng nhập an toàn, mật khẩu băm bằng bcrypt, phân quyền rõ ràng cho 3 vai trò.', tone: 'from-brand-500 to-violet-500' },
  { icon: Layers, title: 'Tài liệu đa dạng', text: 'Xem PDF ngay trên trình duyệt, video bài giảng nhúng sẵn, bài đọc trình bày đẹp mắt.', tone: 'from-sky-500 to-cyan-500' },
  { icon: ClipboardCheck, title: 'Bài tập & chấm điểm', text: 'Nộp bài bằng tệp hoặc văn bản, hạn nộp rõ ràng; giảng viên chấm điểm và nhận xét.', tone: 'from-amber-500 to-orange-500' },
  { icon: TrendingUp, title: 'Theo dõi tiến độ', text: 'Đánh dấu bài đã học, thanh tiến độ trực quan và giấy chứng nhận khi hoàn thành.', tone: 'from-emerald-500 to-teal-500' },
  { icon: LayoutDashboard, title: 'Quản trị tập trung', text: 'Khóa/mở khóa tài khoản, quản lý danh mục và mọi khóa học trên toàn hệ thống.', tone: 'from-pink-500 to-rose-500' },
  { icon: Sparkles, title: 'Trải nghiệm hiện đại', text: 'Giao diện responsive, chế độ tối dịu mắt và tìm kiếm nhanh với Ctrl + K.', tone: 'from-violet-500 to-fuchsia-500' },
];

const ROLES = [
  {
    icon: GraduationCap,
    title: 'Sinh viên',
    tone: 'from-brand-600 to-violet-600',
    items: ['Xem các lớp đang mở và ghi danh', 'Học bài, tải tài liệu do giảng viên cung cấp', 'Nộp bài tập bằng tệp hoặc văn bản', 'Xem điểm, nhận xét và tiến độ học tập'],
  },
  {
    icon: BookOpenCheck,
    title: 'Giảng viên',
    tone: 'from-emerald-500 to-teal-600',
    items: ['Tạo, sửa, xóa khóa học của mình', 'Đăng tài liệu PDF, link video, bài đọc', 'Tạo bài tập với hạn nộp và thang điểm', 'Xem danh sách sinh viên, chấm điểm bài nộp'],
  },
  {
    icon: ShieldCheck,
    title: 'Quản trị viên',
    tone: 'from-orange-500 to-pink-600',
    items: ['Thống kê toàn hệ thống', 'Quản lý người dùng, khóa/mở khóa tài khoản', 'Quản lý danh mục khóa học', 'Đổi trạng thái hoặc gỡ khóa học vi phạm'],
  },
];

export default function HomePage() {
  useTitle();
  const user = useSelector((s) => s.auth.user);
  const categories = useSelector((s) => s.courses.categories);
  const { data: stats } = useAsync(() => statsApi.public().then((r) => r.data), []);
  const { data: featured, loading } = useAsync(() => courseApi.list({ sort: 'popular', limit: 6 }).then((r) => r.data), []);
  const start = user ? HOME_BY_ROLE[user.role] : '/register';

  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="relative">
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
          <div className="absolute -top-32 left-[15%] size-[480px] rounded-full bg-brand-400/30 blur-3xl animate-blob dark:bg-brand-600/25" />
          <div className="absolute right-0 top-10 size-[420px] rounded-full bg-fuchsia-400/25 blur-3xl animate-blob [animation-delay:-6s] dark:bg-fuchsia-600/15" />
          <div className="absolute -bottom-20 left-0 size-[340px] rounded-full bg-sky-300/30 blur-3xl animate-blob [animation-delay:-12s] dark:bg-sky-600/15" />
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-4 pb-24 pt-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:pt-20">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/70 px-3.5 py-1.5 text-xs font-bold text-brand-700 shadow-sm backdrop-blur dark:border-brand-500/30 dark:bg-white/5 dark:text-brand-300">
              <Sparkles className="size-3.5" /> Nền tảng lớp học trực tuyến thế hệ mới
            </span>
            <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.08] tracking-tight sm:text-6xl lg:text-[4rem]">
              Lớp học của bạn,
              <br />
              <span className="text-gradient">mọi lúc, mọi nơi.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">
              Giảng viên tạo khóa học, đăng tài liệu và giao bài tập. Sinh viên ghi danh, học theo lộ trình, nộp bài và theo dõi điểm số. Tất cả trên một nền tảng duy nhất.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button to={start} size="lg" iconRight={ArrowRight}>
                {user ? 'Vào lớp học của tôi' : 'Bắt đầu miễn phí'}
              </Button>
              <Button to="/courses" size="lg" variant="outline" icon={Compass}>
                Khám phá khóa học
              </Button>
            </div>
            <div className="mt-12 grid max-w-lg grid-cols-3 gap-6">
              {[
                { label: 'Khóa học đang mở', value: stats?.courses },
                { label: 'Sinh viên', value: stats?.students },
                { label: 'Giảng viên', value: stats?.teachers },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {s.value === undefined ? '—' : <AnimatedNumber value={s.value} />}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
          <HeroVisual course={featured?.[0]} />
        </div>
      </section>

      {/* DANH MỤC */}
      <section className="border-y border-slate-200/70 bg-white/60 py-16 backdrop-blur dark:border-white/5 dark:bg-white/[0.02]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">Lĩnh vực đào tạo</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Khám phá theo danh mục</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c, i) => {
              const Icon = categoryIcon(c.slug);
              return (
                <Link
                  key={c._id}
                  to={`/courses?category=${c.slug}`}
                  style={{ animationDelay: `${i * 60}ms` }}
                  className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-all hover:-translate-y-1 hover:shadow-lg animate-fade-up dark:border-white/10 dark:bg-white/5"
                >
                  <span
                    className="grid size-14 shrink-0 place-items-center rounded-2xl text-white shadow-lg transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105"
                    style={{ background: `linear-gradient(135deg, ${c.color}, ${c.color}cc)`, boxShadow: `0 12px 24px -12px ${c.color}` }}
                  >
                    <Icon className="size-7" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-slate-900 dark:text-white">{c.name}</span>
                    <span className="mt-0.5 block truncate text-sm text-slate-500 dark:text-slate-400">{c.description}</span>
                    <span className="mt-1.5 block text-xs font-semibold" style={{ color: c.color }}>{c.openCourseCount} khóa học đang mở</span>
                  </span>
                  <ArrowRight className="size-5 shrink-0 -translate-x-2 text-slate-300 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* KHÓA HỌC NỔI BẬT */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">Khóa học nổi bật</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Được nhiều sinh viên ghi danh nhất</h2>
          </div>
          <Button to="/courses" variant="soft" iconRight={ArrowRight}>
            Xem tất cả khóa học
          </Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }, (_, i) => <CourseCardSkeleton key={i} />)
            : featured?.map((c, i) => <CourseCard key={c._id} course={c} style={{ animationDelay: `${i * 70}ms` }} />)}
        </div>
      </section>

      {/* TÍNH NĂNG */}
      <section id="tinh-nang" className="relative scroll-mt-20 bg-slate-950 py-24 text-white">
        <div className="absolute inset-0 bg-dots opacity-[0.08]" />
        <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-linear-to-r from-transparent via-brand-400 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-brand-300">Tính năng</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Mọi thứ một lớp học cần</h2>
            <p className="mt-4 text-slate-400">Xây dựng trên MERN Stack: MongoDB, Express.js, React và Node.js với RESTful API và Redux Toolkit.</p>
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="group rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition-all hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.07]">
                <div className={cn('grid size-12 place-items-center rounded-2xl bg-linear-to-br shadow-lg transition-transform group-hover:scale-110', f.tone)}>
                  <f.icon className="size-6 text-white" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VAI TRÒ */}
      <section id="vai-tro" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">3 vai trò</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Mỗi người một không gian riêng</h2>
          <p className="mt-4 text-slate-500 dark:text-slate-400">Giao diện và quyền hạn được thiết kế riêng cho từng vai trò trong lớp học.</p>
        </div>
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {ROLES.map((r) => (
            <div key={r.title} className="card group overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl">
              <div className={cn('relative overflow-hidden bg-linear-to-br p-6 text-white', r.tone)}>
                <div className="absolute inset-0 bg-dots opacity-30" />
                <div className="absolute -right-6 -top-8 size-28 rounded-full bg-white/15 transition-transform duration-500 group-hover:scale-125" />
                <r.icon className="relative size-10" />
                <h3 className="relative mt-4 text-xl font-bold text-white">{r.title}</h3>
              </div>
              <ul className="space-y-3 p-6">
                {r.items.map((it) => (
                  <li key={it} className="flex gap-3 text-sm text-slate-600 dark:text-slate-300">
                    <CircleCheck className="mt-0.5 size-[18px] shrink-0 text-emerald-500" />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-20 grid gap-8 md:grid-cols-3">
          {[
            { icon: UserPlus, title: 'Tạo tài khoản', text: 'Đăng ký vai trò Sinh viên hoặc Giảng viên chỉ trong 30 giây.' },
            { icon: FileText, title: 'Ghi danh & học', text: 'Chọn khóa học đang mở, xem tài liệu và đánh dấu bài đã học.' },
            { icon: Award, title: 'Nộp bài & nhận điểm', text: 'Nộp bài trước hạn, nhận điểm, nhận xét và chứng nhận hoàn thành.' },
          ].map((s, i) => (
            <div key={s.title} className="relative text-center">
              {i < 2 && <div className="absolute left-[60%] top-8 hidden h-px w-[80%] border-t-2 border-dashed border-brand-200 md:block dark:border-brand-500/30" />}
              <div className="relative mx-auto grid size-16 place-items-center rounded-2xl bg-white text-brand-600 shadow-lg ring-1 ring-slate-200 dark:bg-slate-900 dark:text-brand-400 dark:ring-white/10">
                <s.icon className="size-7" />
                <span className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-linear-to-br from-brand-600 to-fuchsia-500 text-xs font-bold text-white">{i + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm text-slate-500 dark:text-slate-400">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-brand-600 via-violet-600 to-fuchsia-600 px-6 py-14 text-center text-white shadow-2xl shadow-brand-600/30 sm:px-12">
          <div className="absolute inset-0 bg-dots opacity-25" />
          <div className="absolute -left-16 -top-16 size-64 rounded-full bg-white/10 animate-blob" />
          <div className="absolute -bottom-20 -right-10 size-72 rounded-full bg-fuchsia-300/20 animate-blob [animation-delay:-8s]" />
          <div className="relative">
            <UsersRound className="mx-auto size-12 text-white/90" />
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Sẵn sàng cho buổi học đầu tiên?</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/80">Tạo tài khoản miễn phí, ghi danh khóa học và bắt đầu học ngay hôm nay.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button to={start} variant="white" size="lg" iconRight={ArrowRight}>
                {user ? 'Vào lớp học' : 'Tạo tài khoản'}
              </Button>
              <Button to="/courses" size="lg" className="border border-white/30 bg-white/10 shadow-none backdrop-blur hover:bg-white/20">
                Xem khóa học
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

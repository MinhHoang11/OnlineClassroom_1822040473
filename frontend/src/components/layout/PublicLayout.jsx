// Khung trang công khai: thanh điều hướng trong suốt + chân trang
import { ArrowRight, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { cn } from '../../utils/cn';
import { HOME_BY_ROLE } from '../../utils/constants';
import { Button } from '../ui';
import { Logo, ThemeToggle, UserMenu } from './common';

const LINKS = [
  { to: '/', label: 'Trang chủ', end: true },
  { to: '/courses', label: 'Khóa học' },
  { to: '/#tinh-nang', label: 'Tính năng', hash: true },
  { to: '/#vai-tro', label: 'Vai trò', hash: true },
];

function Navbar() {
  const user = useSelector((s) => s.auth.user);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  const linkCls = ({ isActive }) =>
    cn(
      'rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
      isActive ? 'text-brand-700 dark:text-brand-300' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white',
    );

  return (
    <header className={cn('sticky top-0 z-40 transition-all duration-300', scrolled ? 'glass border-b shadow-[0_8px_30px_-12px_rgb(15_23_42/0.12)]' : 'border-b border-transparent')}>
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) =>
            l.hash ? (
              <a key={l.to} href={l.to} className={linkCls({ isActive: false })}>
                {l.label}
              </a>
            ) : (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>
                {l.label}
              </NavLink>
            ),
          )}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <>
              <Button to={HOME_BY_ROLE[user.role]} size="sm" className="hidden sm:inline-flex" iconRight={ArrowRight}>
                Vào lớp học
              </Button>
              <UserMenu />
            </>
          ) : (
            <>
              <Button to="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
                Đăng nhập
              </Button>
              <Button to="/register" size="sm" className="hidden sm:inline-flex">
                Đăng ký miễn phí
              </Button>
            </>
          )}
          <button type="button" className="grid size-10 place-items-center rounded-xl hover:bg-slate-100 md:hidden dark:hover:bg-white/10" onClick={() => setOpen((o) => !o)} aria-label="Mở menu">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="glass border-t px-4 pb-5 pt-2 animate-fade-in md:hidden">
          {LINKS.map((l) => (
            <a key={l.to} href={l.to} className="block rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10">
              {l.label}
            </a>
          ))}
          {!user && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button to="/login" variant="outline">Đăng nhập</Button>
              <Button to="/register">Đăng ký</Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-slate-200/70 bg-white/60 dark:border-white/5 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            Nền tảng lớp học trực tuyến giúp giảng viên tổ chức khóa học, chia sẻ tài liệu, giao bài tập và theo dõi tiến độ của từng sinh viên.
          </p>
          <p className="mt-4 text-xs text-slate-400">Xây dựng với MongoDB · Express.js · React · Node.js</p>
        </div>
        <div>
          <h4 className="text-sm font-bold">Khám phá</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-500 dark:text-slate-400">
            <li><a href="/courses" className="hover:text-brand-600">Tất cả khóa học</a></li>
            <li><a href="/register" className="hover:text-brand-600">Tạo tài khoản</a></li>
            <li><a href="/login" className="hover:text-brand-600">Đăng nhập</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold">Đồ án môn học</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-500 dark:text-slate-400">
            <li>Phát triển ứng dụng Web</li>
            <li>Sinh viên: Phan Minh Hoàng</li>
            <li>MSSV: 1822040473</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200/70 py-5 text-center text-xs text-slate-400 dark:border-white/5">
        © {new Date().getFullYear()} EduNova · Hệ thống Lớp học Trực tuyến
      </div>
    </footer>
  );
}

export default function PublicLayout() {
  const location = useLocation();
  useEffect(() => {
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

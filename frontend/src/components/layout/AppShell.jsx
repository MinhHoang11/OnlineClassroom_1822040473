// Khung trang sau khi đăng nhập: thanh bên theo vai trò + thanh trên
import {
  ChartColumn,
  Command,
  Compass,
  FolderKanban,
  LayoutDashboard,
  Menu,
  PlusCircle,
  Search,
  Tags,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { fetchTeaching } from '../../store/courseSlice';
import { fetchMyEnrollments } from '../../store/enrollmentSlice';
import { setPaletteOpen, setSidebarOpen } from '../../store/uiSlice';
import { cn } from '../../utils/cn';
import { ROLE_LABELS } from '../../utils/constants';
import { ProgressRing } from '../ui';
import { Logo, ThemeToggle, UserMenu } from './common';

const NAV = {
  student: [
    { to: '/student', label: 'Tổng quan', icon: LayoutDashboard, end: true },
    { to: '/courses', label: 'Khám phá khóa học', icon: Compass },
    { to: '/student/grades', label: 'Điểm số của tôi', icon: ChartColumn },
    { to: '/profile', label: 'Hồ sơ cá nhân', icon: UserRound },
  ],
  teacher: [
    { to: '/teacher', label: 'Tổng quan', icon: LayoutDashboard, end: true },
    { to: '/teacher/courses/new', label: 'Tạo khóa học', icon: PlusCircle },
    { to: '/courses', label: 'Khám phá khóa học', icon: Compass },
    { to: '/profile', label: 'Hồ sơ cá nhân', icon: UserRound },
  ],
  admin: [
    { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'Người dùng', icon: UsersRound },
    { to: '/admin/courses', label: 'Khóa học', icon: FolderKanban },
    { to: '/admin/categories', label: 'Danh mục', icon: Tags },
    { to: '/courses', label: 'Trang khóa học', icon: Compass, end: true },
    { to: '/profile', label: 'Hồ sơ cá nhân', icon: UserRound },
  ],
};

function NavItem({ to, label, icon: Icon, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all',
          isActive
            ? 'bg-linear-to-r from-brand-600 to-violet-600 text-white shadow-lg shadow-brand-600/25'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white',
        )
      }
    >
      <Icon className="size-[18px] shrink-0" />
      {label}
    </NavLink>
  );
}

function MyCourseLinks() {
  const user = useSelector((s) => s.auth.user);
  const enrollments = useSelector((s) => s.enrollments.items);
  const teaching = useSelector((s) => s.courses.teaching.items);

  if (user.role === 'student') {
    if (!enrollments.length) return null;
    return (
      <div className="mt-7">
        <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">Khóa học của tôi</p>
        <div className="space-y-0.5">
          {enrollments.slice(0, 5).map((e) => (
            <Link
              key={e._id}
              to={`/student/courses/${e.course._id}/learn`}
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
            >
              <ProgressRing value={e.progress} size={26} stroke={3.5}>
                <span />
              </ProgressRing>
              <span className="min-w-0 flex-1 truncate">{e.course.title}</span>
              <span className="text-[11px] font-bold tabular-nums text-slate-400">{e.progress}%</span>
            </Link>
          ))}
        </div>
      </div>
    );
  }
  if (user.role === 'teacher' && teaching.length) {
    return (
      <div className="mt-7">
        <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">Khóa học đang dạy</p>
        <div className="space-y-0.5">
          {teaching.slice(0, 6).map((c) => (
            <NavLink
              key={c._id}
              to={`/teacher/courses/${c._id}`}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white',
                )
              }
            >
              <span className="size-2 shrink-0 rounded-full" style={{ background: c.category?.color }} />
              <span className="min-w-0 flex-1 truncate">{c.title}</span>
              {c.pendingCount > 0 && <span className="rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">{c.pendingCount}</span>}
            </NavLink>
          ))}
        </div>
      </div>
    );
  }
  return null;
}

function Sidebar() {
  const user = useSelector((s) => s.auth.user);
  const open = useSelector((s) => s.ui.sidebarOpen);
  const dispatch = useDispatch();
  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm animate-fade-in lg:hidden" onClick={() => dispatch(setSidebarOpen(false))} />}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-slate-200/70 bg-white/95 backdrop-blur-xl transition-transform duration-300 dark:border-white/5 dark:bg-slate-950/95 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-[72px] items-center justify-between px-5">
          <Logo />
          <button type="button" className="grid size-9 place-items-center rounded-xl hover:bg-slate-100 lg:hidden dark:hover:bg-white/10" onClick={() => dispatch(setSidebarOpen(false))} aria-label="Đóng menu">
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-4 pt-2">
          <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">{ROLE_LABELS[user.role]}</p>
          <nav className="space-y-1">
            {NAV[user.role].map((item) => (
              <NavItem key={item.to} {...item} />
            ))}
          </nav>
          <MyCourseLinks />
        </div>
        <div className="p-4">
          <button
            type="button"
            onClick={() => dispatch(setPaletteOpen(true))}
            className="group relative w-full overflow-hidden rounded-2xl bg-linear-to-br from-brand-600 via-violet-600 to-fuchsia-500 p-4 text-left text-white shadow-lg shadow-brand-600/25"
          >
            <div className="absolute -right-6 -top-6 size-24 rounded-full bg-white/15 transition-transform duration-500 group-hover:scale-125" />
            <Command className="relative size-5" />
            <p className="relative mt-2 text-sm font-bold">Tìm nhanh mọi thứ</p>
            <p className="relative mt-0.5 text-xs text-white/80">
              Nhấn <kbd className="rounded bg-white/20 px-1 font-semibold">Ctrl</kbd> + <kbd className="rounded bg-white/20 px-1 font-semibold">K</kbd> ở bất kỳ đâu
            </p>
          </button>
        </div>
      </aside>
    </>
  );
}

function Topbar() {
  const dispatch = useDispatch();
  return (
    <header className="glass sticky top-0 z-30 border-b">
      <div className="flex h-[72px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button type="button" className="grid size-10 place-items-center rounded-xl hover:bg-slate-100 lg:hidden dark:hover:bg-white/10" onClick={() => dispatch(setSidebarOpen(true))} aria-label="Mở menu">
          <Menu className="size-5" />
        </button>
        <button
          type="button"
          onClick={() => dispatch(setPaletteOpen(true))}
          className="flex h-10 w-full max-w-md items-center gap-3 rounded-xl border border-slate-200 bg-white/70 px-3.5 text-sm text-slate-400 shadow-xs transition-colors hover:border-brand-300 dark:border-white/10 dark:bg-white/5"
        >
          <Search className="size-4" />
          <span className="flex-1 truncate text-left">Tìm khóa học, trang...</span>
          <kbd className="hidden rounded-md border border-slate-200 px-1.5 py-0.5 text-[11px] font-semibold sm:block dark:border-white/10">Ctrl K</kbd>
        </button>
        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}

export default function AppShell() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const location = useLocation();

  useEffect(() => {
    if (user?.role === 'student') dispatch(fetchMyEnrollments());
    if (user?.role === 'teacher') dispatch(fetchTeaching());
  }, [dispatch, user?.role, user?._id]);

  useEffect(() => {
    dispatch(setSidebarOpen(false));
    window.scrollTo(0, 0);
  }, [dispatch, location.pathname]);

  if (!user) return null;
  return (
    <div className="min-h-screen">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 right-0 size-[520px] rounded-full bg-brand-400/10 blur-3xl dark:bg-brand-500/10" />
        <div className="absolute bottom-0 left-1/3 size-[420px] rounded-full bg-fuchsia-400/10 blur-3xl dark:bg-fuchsia-500/5" />
      </div>
      <Sidebar />
      <div className="lg:pl-[272px]">
        <Topbar />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

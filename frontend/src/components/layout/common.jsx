// Logo, nút đổi giao diện sáng/tối, menu người dùng
import { ChevronDown, GraduationCap, LayoutDashboard, LogOut, Moon, Sun, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../../store/authSlice';
import { resetEnrollments } from '../../store/enrollmentSlice';
import { toast, toggleTheme } from '../../store/uiSlice';
import { cn } from '../../utils/cn';
import { HOME_BY_ROLE, ROLE_LABELS } from '../../utils/constants';
import { Avatar } from '../ui';

export function Logo({ className, compact = false, light = false }) {
  return (
    <Link to="/" className={cn('group flex items-center gap-2.5', className)}>
      <span className="relative grid size-10 place-items-center rounded-2xl bg-linear-to-br from-brand-600 via-violet-600 to-fuchsia-500 shadow-lg shadow-brand-600/30 transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105">
        <GraduationCap className="size-6 text-white" strokeWidth={2.2} />
        <span className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-white bg-emerald-400 dark:border-slate-900" />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className={cn('block text-xl font-extrabold tracking-tight', light ? 'text-white' : 'text-slate-900 dark:text-white')}>
            Edu<span className={light ? 'bg-linear-to-r from-white to-fuchsia-200 bg-clip-text text-transparent' : 'text-gradient'}>Nova</span>
          </span>
          <span className={cn('mt-0.5 block text-[10.5px] font-semibold uppercase tracking-[0.14em]', light ? 'text-white/70' : 'text-slate-400')}>Lớp học trực tuyến</span>
        </span>
      )}
    </Link>
  );
}

export function ThemeToggle({ className }) {
  const dispatch = useDispatch();
  const theme = useSelector((s) => s.ui.theme);
  return (
    <button
      type="button"
      onClick={() => dispatch(toggleTheme())}
      className={cn('relative grid size-10 place-items-center overflow-hidden rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white', className)}
      aria-label="Đổi giao diện sáng/tối"
      title={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
    >
      <Sun className={cn('absolute size-5 transition-all duration-500', theme === 'dark' ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-0 opacity-0')} />
      <Moon className={cn('absolute size-5 transition-all duration-500', theme === 'dark' ? '-rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100')} />
    </button>
  );
}

export function useLogout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  return () => {
    dispatch(logout());
    dispatch(resetEnrollments());
    dispatch(toast.info('Hẹn gặp lại bạn!', 'Đã đăng xuất'));
    navigate('/login');
  };
}

export function UserMenu() {
  const user = useSelector((s) => s.auth.user);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const doLogout = useLogout();

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  if (!user) return null;
  const item = 'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white';
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2.5 rounded-2xl py-1 pl-1 pr-2 transition-colors hover:bg-slate-100 dark:hover:bg-white/10"
      >
        <Avatar name={user.name} size="sm" />
        <span className="hidden text-left leading-tight md:block">
          <span className="block max-w-36 truncate text-sm font-bold text-slate-800 dark:text-white">{user.name}</span>
          <span className="block text-xs text-slate-500">{ROLE_LABELS[user.role]}</span>
        </span>
        <ChevronDown className={cn('hidden size-4 text-slate-400 transition-transform md:block', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-2xl shadow-slate-900/10 animate-scale-in dark:border-white/10 dark:bg-slate-900">
          <div className="flex items-center gap-3 rounded-xl bg-linear-to-br from-brand-50 to-violet-50 p-3 dark:from-brand-500/10 dark:to-violet-500/10">
            <Avatar name={user.name} size="md" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>
          <div className="mt-2 space-y-0.5" onClick={() => setOpen(false)}>
            <Link to={HOME_BY_ROLE[user.role]} className={item}>
              <LayoutDashboard className="size-4" /> Bảng điều khiển
            </Link>
            <Link to="/profile" className={item}>
              <UserRound className="size-4" /> Hồ sơ cá nhân
            </Link>
            <button type="button" onClick={doLogout} className={cn(item, 'text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/10')}>
              <LogOut className="size-4" /> Đăng xuất
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

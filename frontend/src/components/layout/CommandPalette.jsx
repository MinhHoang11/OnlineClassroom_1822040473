// Bảng lệnh nhanh (Ctrl + K): tìm khóa học và chuyển trang bằng bàn phím
import { ArrowRight, BookOpen, ChartColumn, CornerDownLeft, FolderKanban, House, LayoutDashboard, Search, Sparkles, Tags, UserRound, UsersRound } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { courseApi } from '../../api';
import { useDebounce } from '../../hooks';
import { setPaletteOpen } from '../../store/uiSlice';
import { cn } from '../../utils/cn';
import { CourseCover } from '../course';

const ACTIONS = {
  all: [
    { label: 'Trang chủ', to: '/', icon: House },
    { label: 'Khám phá khóa học', to: '/courses', icon: Sparkles },
  ],
  student: [
    { label: 'Bảng điều khiển học tập', to: '/student', icon: LayoutDashboard },
    { label: 'Điểm số của tôi', to: '/student/grades', icon: ChartColumn },
  ],
  teacher: [
    { label: 'Bảng điều khiển giảng viên', to: '/teacher', icon: LayoutDashboard },
    { label: 'Tạo khóa học mới', to: '/teacher/courses/new', icon: BookOpen },
  ],
  admin: [
    { label: 'Tổng quan hệ thống', to: '/admin', icon: LayoutDashboard },
    { label: 'Quản lý người dùng', to: '/admin/users', icon: UsersRound },
    { label: 'Quản lý khóa học', to: '/admin/courses', icon: FolderKanban },
    { label: 'Danh mục khóa học', to: '/admin/categories', icon: Tags },
  ],
  auth: [{ label: 'Hồ sơ cá nhân', to: '/profile', icon: UserRound }],
};

export default function CommandPalette() {
  const open = useSelector((s) => s.ui.paletteOpen);
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [courses, setCourses] = useState([]);
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const query = useDebounce(q.trim(), 250);

  // Phím tắt Ctrl/⌘ + K
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        dispatch(setPaletteOpen(!open));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch, open]);

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    courseApi
      .list({ q: query, limit: 5, sort: 'popular' })
      .then((res) => alive && setCourses(res.data))
      .catch(() => alive && setCourses([]));
    return () => {
      alive = false;
    };
  }, [query, open]);

  const actions = useMemo(() => {
    const list = [...ACTIONS.all, ...(user ? [...ACTIONS[user.role], ...ACTIONS.auth] : [])];
    const k = q.trim().toLowerCase();
    return k ? list.filter((a) => a.label.toLowerCase().includes(k)) : list;
  }, [q, user]);

  const items = [...courses.map((c) => ({ type: 'course', course: c, to: `/courses/${c._id}` })), ...actions.map((a) => ({ type: 'action', ...a }))];

  const go = (item) => {
    dispatch(setPaletteOpen(false));
    navigate(item.to);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(items.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter' && items[active]) {
      go(items[active]);
    } else if (e.key === 'Escape') {
      dispatch(setPaletteOpen(false));
    }
  };

  if (!open) return null;
  let index = -1;
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-start justify-center p-4 pt-[12vh]">
      <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm animate-fade-in" onClick={() => dispatch(setPaletteOpen(false))} />
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl animate-scale-in dark:border-white/10 dark:bg-slate-900">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 dark:border-white/5">
          <Search className="size-5 text-brand-500" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Tìm khóa học, trang, chức năng..."
            className="h-16 w-full bg-transparent text-[15px] text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
          <kbd className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-400 dark:border-white/10">ESC</kbd>
        </div>
        <div className="max-h-[55vh] overflow-y-auto p-2">
          {courses.length > 0 && <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">Khóa học</p>}
          {courses.map((c) => {
            index += 1;
            const i = index;
            return (
              <button
                key={c._id}
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(items[i])}
                className={cn('flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-colors', active === i && 'bg-brand-50 dark:bg-brand-500/10')}
              >
                <CourseCover course={c} size="xs" className="h-10 w-16 shrink-0 rounded-xl" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">{c.title}</span>
                  <span className="block truncate text-xs text-slate-500">
                    {c.code} · {c.teacher?.name} · {c.studentCount} học viên
                  </span>
                </span>
                {active === i && <CornerDownLeft className="size-4 text-brand-500" />}
              </button>
            );
          })}
          {actions.length > 0 && <p className="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">Đi tới</p>}
          {actions.map((a) => {
            index += 1;
            const i = index;
            const Icon = a.icon;
            return (
              <button
                key={a.to}
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(items[i])}
                className={cn('flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition-colors dark:text-slate-200', active === i && 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300')}
              >
                <span className="grid size-8 place-items-center rounded-xl bg-slate-100 dark:bg-white/5">
                  <Icon className="size-4" />
                </span>
                <span className="flex-1">{a.label}</span>
                {active === i && <ArrowRight className="size-4" />}
              </button>
            );
          })}
          {items.length === 0 && <p className="px-3 py-10 text-center text-sm text-slate-500">Không tìm thấy kết quả cho “{q}”</p>}
        </div>
        <div className="flex items-center gap-4 border-t border-slate-100 bg-slate-50/80 px-5 py-3 text-xs text-slate-500 dark:border-white/5 dark:bg-white/[0.02]">
          <span><kbd className="font-semibold">↑↓</kbd> di chuyển</span>
          <span><kbd className="font-semibold">Enter</kbd> mở</span>
          <span className="ml-auto font-medium">EduNova · Tìm nhanh</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}

// Bảo vệ route theo trạng thái đăng nhập và vai trò; chọn khung trang phù hợp
import { ShieldX } from 'lucide-react';
import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { HOME_BY_ROLE, ROLE_LABELS } from '../../utils/constants';
import { Button, PageLoader } from '../ui';
import AppShell from './AppShell';
import PublicLayout from './PublicLayout';

export function Forbidden({ roles }) {
  const user = useSelector((s) => s.auth.user);
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-24 text-center animate-fade-up">
      <div className="mb-5 grid size-20 place-items-center rounded-3xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
        <ShieldX className="size-10" />
      </div>
      <h1 className="text-2xl font-bold">Không có quyền truy cập</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Trang này chỉ dành cho {roles?.map((r) => ROLE_LABELS[r]).join(' / ')}. Bạn đang đăng nhập với vai trò {ROLE_LABELS[user?.role]}.
      </p>
      <Button to={HOME_BY_ROLE[user?.role] || '/'} className="mt-6">
        Về trang của tôi
      </Button>
    </div>
  );
}

export function RequireAuth({ roles, children }) {
  const { user, initialized } = useSelector((s) => s.auth);
  const location = useLocation();
  if (!initialized) return <PageLoader label="Đang kiểm tra phiên đăng nhập..." />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (roles && !roles.includes(user.role)) return <Forbidden roles={roles} />;
  return children ?? <Outlet />;
}

export function GuestOnly({ children }) {
  const { user, initialized } = useSelector((s) => s.auth);
  const location = useLocation();
  if (!initialized) return <PageLoader />;
  if (user) return <Navigate to={location.state?.from || HOME_BY_ROLE[user.role]} replace />;
  return children ?? <Outlet />;
}

// Trang khóa học: đã đăng nhập thì hiển thị trong khung có thanh bên, chưa thì khung công khai
export function SmartLayout() {
  const { user, initialized } = useSelector((s) => s.auth);
  if (!initialized) return <PageLoader />;
  return user ? <AppShell /> : <PublicLayout />;
}

export function DashboardRedirect() {
  const user = useSelector((s) => s.auth.user);
  return <Navigate to={HOME_BY_ROLE[user?.role] || '/'} replace />;
}

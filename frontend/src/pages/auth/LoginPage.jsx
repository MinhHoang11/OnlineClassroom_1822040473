// Đăng nhập (JWT); có nút điền nhanh tài khoản demo
import { BookOpenCheck, CircleAlert, GraduationCap, LockKeyhole, LogIn, Mail, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Field, Input, PasswordInput } from '../../components/form';
import { Button } from '../../components/ui';
import { useTitle } from '../../hooks';
import { login } from '../../store/authSlice';
import { toast } from '../../store/uiSlice';
import { cn } from '../../utils/cn';
import { DEMO_ACCOUNTS, HOME_BY_ROLE } from '../../utils/constants';

const DEMO_ICONS = { student: GraduationCap, teacher: BookOpenCheck, admin: ShieldCheck };

export default function LoginPage() {
  useTitle('Đăng nhập');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const loading = useSelector((s) => s.auth.status === 'loading');
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email.trim() || !form.password) return setError('Vui lòng nhập email và mật khẩu');
    const res = await dispatch(login({ email: form.email.trim(), password: form.password }));
    if (login.fulfilled.match(res)) {
      const user = res.payload.user;
      dispatch(toast.success(`Chào mừng ${user.name} quay trở lại!`, 'Đăng nhập thành công'));
      navigate(location.state?.from || HOME_BY_ROLE[user.role], { replace: true });
    } else {
      setError(res.payload?.message || 'Đăng nhập thất bại');
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-extrabold tracking-tight">Chào mừng trở lại 👋</h2>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Đăng nhập để tiếp tục hành trình học tập của bạn.</p>

      <div className="mt-7">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Dùng thử nhanh với tài khoản demo</p>
        <div className="grid grid-cols-3 gap-2">
          {DEMO_ACCOUNTS.map((a) => {
            const Icon = DEMO_ICONS[a.role];
            const active = form.email === a.email;
            return (
              <button
                key={a.role}
                type="button"
                onClick={() => {
                  setForm({ email: a.email, password: a.password });
                  setError('');
                }}
                className={cn(
                  'flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 text-xs font-semibold transition-all',
                  active
                    ? 'border-brand-500 bg-brand-50 text-brand-700 ring-4 ring-brand-500/10 dark:bg-brand-500/10 dark:text-brand-300'
                    : 'border-slate-200 text-slate-600 hover:border-brand-300 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5',
                )}
              >
                <Icon className="size-5" />
                {a.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="my-6 flex items-center gap-3 text-xs font-semibold text-slate-400">
        <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" /> hoặc nhập thông tin <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
      </div>

      <form onSubmit={submit} className="space-y-5" noValidate>
        {error && (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700 animate-scale-in dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            <CircleAlert className="mt-0.5 size-5 shrink-0" />
            {error}
          </div>
        )}
        <Field label="Email" htmlFor="email">
          <Input id="email" type="email" icon={Mail} autoComplete="email" placeholder="ban@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label="Mật khẩu" htmlFor="password">
          <PasswordInput id="password" icon={LockKeyhole} autoComplete="current-password" placeholder="••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={loading} icon={LogIn}>
          Đăng nhập
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-500">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="font-bold text-brand-600 hover:underline dark:text-brand-400">
          Đăng ký miễn phí
        </Link>
      </p>
    </div>
  );
}

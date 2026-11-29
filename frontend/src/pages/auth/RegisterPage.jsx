// Đăng ký tài khoản Sinh viên hoặc Giảng viên
import { BookOpenCheck, CircleAlert, CircleCheck, GraduationCap, LockKeyhole, Mail, UserPlus, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Field, Input, PasswordInput } from '../../components/form';
import { Button } from '../../components/ui';
import { useTitle } from '../../hooks';
import { register } from '../../store/authSlice';
import { toast } from '../../store/uiSlice';
import { cn } from '../../utils/cn';
import { HOME_BY_ROLE } from '../../utils/constants';

const ROLES = [
  { value: 'student', label: 'Sinh viên', text: 'Ghi danh, học và nộp bài', icon: GraduationCap },
  { value: 'teacher', label: 'Giảng viên', text: 'Tạo khóa học, chấm điểm', icon: BookOpenCheck },
];

function validate(f) {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Họ tên phải có ít nhất 2 ký tự';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Email không hợp lệ';
  if (f.password.length < 6) e.password = 'Mật khẩu phải có ít nhất 6 ký tự';
  if (f.confirm !== f.password) e.confirm = 'Mật khẩu nhập lại không khớp';
  return e;
}

export default function RegisterPage() {
  useTitle('Đăng ký');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loading = useSelector((s) => s.auth.status === 'loading');
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'student' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
  };

  const strength = [/.{8,}/, /[A-Z]/, /\d/, /[^\w\s]/].filter((r) => r.test(form.password)).length;

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const res = await dispatch(register({ name: form.name.trim(), email: form.email.trim(), password: form.password, role: form.role }));
    if (register.fulfilled.match(res)) {
      dispatch(toast.celebrate('Tài khoản của bạn đã sẵn sàng.', 'Đăng ký thành công! 🎉'));
      navigate(HOME_BY_ROLE[res.payload.user.role], { replace: true });
    } else {
      setErrors(res.payload?.errors || {});
      setMessage(res.payload?.message || 'Đăng ký thất bại');
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-extrabold tracking-tight">Tạo tài khoản mới</h2>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Miễn phí và chỉ mất chưa tới một phút.</p>

      <form onSubmit={submit} className="mt-7 space-y-5" noValidate>
        <div className="grid grid-cols-2 gap-3">
          {ROLES.map((r) => {
            const active = form.role === r.value;
            return (
              <button
                key={r.value}
                type="button"
                onClick={() => setForm({ ...form, role: r.value })}
                className={cn(
                  'relative flex flex-col items-start gap-2 rounded-2xl border-2 p-4 text-left transition-all',
                  active ? 'border-brand-500 bg-brand-50/70 dark:bg-brand-500/10' : 'border-slate-200 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/20',
                )}
              >
                {active && <CircleCheck className="absolute right-3 top-3 size-5 text-brand-600 dark:text-brand-400" />}
                <span className={cn('grid size-10 place-items-center rounded-xl', active ? 'bg-linear-to-br from-brand-600 to-violet-600 text-white shadow-lg shadow-brand-600/30' : 'bg-slate-100 text-slate-500 dark:bg-white/5')}>
                  <r.icon className="size-5" />
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">{r.label}</span>
                <span className="text-xs text-slate-500">{r.text}</span>
              </button>
            );
          })}
        </div>

        {message && (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            <CircleAlert className="mt-0.5 size-5 shrink-0" />
            {message}
          </div>
        )}

        <Field label="Họ và tên" error={errors.name} required>
          <Input icon={UserRound} placeholder="Nguyễn Văn A" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
        </Field>
        <Field label="Email" error={errors.email} required>
          <Input icon={Mail} type="email" placeholder="ban@example.com" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Mật khẩu" error={errors.password} required>
            <PasswordInput icon={LockKeyhole} placeholder="Ít nhất 6 ký tự" value={form.password} onChange={set('password')} autoComplete="new-password" />
          </Field>
          <Field label="Nhập lại mật khẩu" error={errors.confirm} required>
            <PasswordInput icon={LockKeyhole} placeholder="Nhập lại" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" />
          </Field>
        </div>
        {form.password && (
          <div className="flex items-center gap-2">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={cn('h-1.5 flex-1 rounded-full transition-colors', i < strength ? ['bg-rose-500', 'bg-amber-500', 'bg-sky-500', 'bg-emerald-500'][strength - 1] : 'bg-slate-200 dark:bg-white/10')} />
            ))}
            <span className="w-20 text-right text-xs font-semibold text-slate-500">{['Rất yếu', 'Yếu', 'Khá', 'Mạnh', 'Rất mạnh'][strength]}</span>
          </div>
        )}
        <Button type="submit" size="lg" className="w-full" loading={loading} icon={UserPlus}>
          Tạo tài khoản {form.role === 'teacher' ? 'Giảng viên' : 'Sinh viên'}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-500">
        Đã có tài khoản?{' '}
        <Link to="/login" className="font-bold text-brand-600 hover:underline dark:text-brand-400">
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}

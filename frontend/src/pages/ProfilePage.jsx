// Hồ sơ cá nhân: cập nhật thông tin và đổi mật khẩu
import { CalendarDays, KeyRound, LockKeyhole, Mail, Phone, Save, ShieldCheck, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { authApi } from '../api';
import { Field, Input, PasswordInput, Textarea } from '../components/form';
import { Avatar, Badge, Button, Card, PageHeader } from '../components/ui';
import { useAction, useTitle } from '../hooks';
import { setToken, updateProfile } from '../store/authSlice';
import { toast } from '../store/uiSlice';
import { ROLE_LABELS } from '../utils/constants';
import { formatDate, formatDateTime } from '../utils/format';

export default function ProfilePage() {
  useTitle('Hồ sơ cá nhân');
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const [form, setForm] = useState({ name: user.name || '', phone: user.phone || '', bio: user.bio || '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwError, setPwError] = useState('');
  const [run, changing] = useAction();

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await dispatch(updateProfile(form));
    setSaving(false);
    if (updateProfile.fulfilled.match(res)) {
      setErrors({});
      dispatch(toast.success('Thông tin cá nhân đã được cập nhật'));
    } else {
      setErrors(res.payload?.errors || {});
      dispatch(toast.error(res.payload?.message));
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    if (pw.newPassword.length < 6) return setPwError('Mật khẩu mới phải có ít nhất 6 ký tự');
    if (pw.newPassword !== pw.confirm) return setPwError('Mật khẩu nhập lại không khớp');
    const res = await run(() => authApi.changePassword({ currentPassword: pw.currentPassword, newPassword: pw.newPassword }));
    if (res) {
      dispatch(setToken(res.data.token));
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
    }
  };

  return (
    <div>
      <PageHeader title="Hồ sơ cá nhân" description="Quản lý thông tin tài khoản và bảo mật." />
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <Card className="h-fit overflow-hidden">
          <div className="relative h-28 bg-linear-to-br from-brand-600 via-violet-600 to-fuchsia-500">
            <div className="absolute inset-0 bg-dots opacity-25" />
          </div>
          <div className="-mt-12 px-6 pb-6 text-center">
            <Avatar name={user.name} size="xl" className="mx-auto ring-4 ring-white dark:ring-slate-900" />
            <h2 className="mt-3 text-xl font-bold">{user.name}</h2>
            <p className="text-sm text-slate-500">{user.email}</p>
            <Badge tone="brand" className="mt-3" icon={ShieldCheck}>
              {ROLE_LABELS[user.role]}
            </Badge>
            <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-left text-sm dark:border-white/5">
              <p className="flex items-center gap-3 text-slate-600 dark:text-slate-300"><Mail className="size-4 text-slate-400" /> {user.email}</p>
              <p className="flex items-center gap-3 text-slate-600 dark:text-slate-300"><Phone className="size-4 text-slate-400" /> {user.phone || 'Chưa cập nhật'}</p>
              <p className="flex items-center gap-3 text-slate-600 dark:text-slate-300"><CalendarDays className="size-4 text-slate-400" /> Tham gia {formatDate(user.createdAt)}</p>
              <p className="flex items-center gap-3 text-slate-600 dark:text-slate-300"><KeyRound className="size-4 text-slate-400" /> Đăng nhập gần nhất {formatDateTime(user.lastLoginAt)}</p>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6 sm:p-8">
            <h3 className="flex items-center gap-2 text-lg font-bold"><UserRound className="size-5 text-brand-600" /> Thông tin cá nhân</h3>
            <form onSubmit={save} className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Họ và tên" error={errors.name} required>
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
                </Field>
                <Field label="Số điện thoại" error={errors.phone}>
                  <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="09xx xxx xxx" />
                </Field>
              </div>
              <Field label="Email" hint="Email dùng để đăng nhập, không thể thay đổi.">
                <Input value={user.email} disabled />
              </Field>
              <Field label="Giới thiệu bản thân" error={errors.bio} hint={user.role === 'teacher' ? 'Hiển thị trong trang chi tiết khóa học của bạn.' : 'Tối đa 500 ký tự.'}>
                <Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} maxLength={500} placeholder="Đôi nét về bạn..." />
              </Field>
              <div className="flex justify-end">
                <Button type="submit" loading={saving} icon={Save}>Lưu thay đổi</Button>
              </div>
            </form>
          </Card>

          <Card className="p-6 sm:p-8">
            <h3 className="flex items-center gap-2 text-lg font-bold"><LockKeyhole className="size-5 text-brand-600" /> Đổi mật khẩu</h3>
            <form onSubmit={changePassword} className="mt-6 space-y-5">
              <Field label="Mật khẩu hiện tại" required>
                <PasswordInput value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} autoComplete="current-password" />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Mật khẩu mới" required>
                  <PasswordInput value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} autoComplete="new-password" />
                </Field>
                <Field label="Nhập lại mật khẩu mới" required error={pwError}>
                  <PasswordInput value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" />
                </Field>
              </div>
              <div className="flex justify-end">
                <Button type="submit" variant="secondary" loading={changing} icon={KeyRound} disabled={!pw.currentPassword || !pw.newPassword}>
                  Cập nhật mật khẩu
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

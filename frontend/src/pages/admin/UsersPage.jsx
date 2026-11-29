// Admin quản lý toàn bộ người dùng: tìm kiếm, lọc theo vai trò/trạng thái, khóa / mở khóa tài khoản
import { Lock, LockOpen, LogIn, Search, ShieldCheck, UserRoundX, UsersRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { adminApi } from '../../api';
import { Field, Input, Select, Textarea } from '../../components/form';
import { Modal } from '../../components/Modal';
import { Avatar, Badge, Button, Card, EmptyState, PageHeader, Pagination, Skeleton, Tabs } from '../../components/ui';
import { useAction, useAsync, useDebounce, useTitle } from '../../hooks';
import { ROLE_LABELS } from '../../utils/constants';
import { formatDate, timeAgo } from '../../utils/format';

const ROLE_TONE = { student: 'brand', teacher: 'green', admin: 'amber' };
const REASONS = ['Vi phạm nội quy lớp học', 'Chia sẻ tài khoản cho người khác', 'Đăng nội dung không phù hợp', 'Yêu cầu của người dùng'];

export default function UsersPage() {
  useTitle('Quản lý người dùng');
  const me = useSelector((s) => s.auth.user);
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const query = useDebounce(q.trim());
  const [lockTarget, setLockTarget] = useState(null);
  const [reason, setReason] = useState('');
  const [run, pending] = useAction();

  useEffect(() => setPage(1), [role, status, query]);
  const { data, loading, reload } = useAsync(
    () => adminApi.users({ role: role || undefined, status: status || undefined, q: query || undefined, page, limit: 10 }),
    [role, status, query, page],
  );
  const users = data?.data || [];

  const lock = async (e) => {
    e.preventDefault();
    const res = await run(() => adminApi.lockUser(lockTarget._id, reason));
    if (res) {
      setLockTarget(null);
      reload({ silent: true });
    }
  };
  const unlock = async (u) => {
    if (await run(() => adminApi.unlockUser(u._id))) reload({ silent: true });
  };

  return (
    <div>
      <PageHeader eyebrow="Quản trị hệ thống" title="Quản lý người dùng" description="Tìm kiếm, lọc và khóa / mở khóa tài khoản trên toàn hệ thống." />

      <Card className="mb-6 flex flex-col gap-3 p-3 lg:flex-row lg:items-center">
        <Tabs
          value={role}
          onChange={setRole}
          tabs={[
            { key: '', label: 'Tất cả' },
            { key: 'student', label: 'Sinh viên' },
            { key: 'teacher', label: 'Giảng viên' },
            { key: 'admin', label: 'Quản trị' },
          ]}
        />
        <div className="flex flex-1 gap-2">
          <div className="flex-1">
            <Input icon={Search} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo họ tên hoặc email..." />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-44">
            <option value="">Mọi trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="locked">Đang bị khóa</option>
          </Select>
        </div>
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm [&_td]:whitespace-nowrap [&_td]:px-4 [&_th]:whitespace-nowrap [&_th]:px-4">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-white/5 dark:bg-white/[0.02]">
              <th className="px-5 py-3.5">Người dùng</th>
              <th className="px-5 py-3.5">Vai trò</th>
              <th className="px-5 py-3.5">Khóa học</th>
              <th className="px-5 py-3.5">Tham gia</th>
              <th className="px-5 py-3.5">Trạng thái</th>
              <th className="px-5 py-3.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/5">
            {loading && !users.length
              ? Array.from({ length: 6 }, (_, i) => (
                  <tr key={i}><td colSpan={6} className="px-5 py-3"><Skeleton className="h-10" /></td></tr>
                ))
              : users.map((u) => (
                  <tr key={u._id} className="transition-colors hover:bg-slate-50/60 dark:hover:bg-white/[0.02]">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} size="md" />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-white">{u.name}{u._id === me._id && <span className="ml-1.5 text-xs font-medium text-brand-600">(bạn)</span>}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3"><Badge tone={ROLE_TONE[u.role]}>{ROLE_LABELS[u.role]}</Badge></td>
                    <td className="px-5 py-3">
                      {u.role === 'admin' ? (
                        <span className="text-slate-400">—</span>
                      ) : (
                        <>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{u.role === 'teacher' ? u.courseCount : u.enrollmentCount} khóa</p>
                          <p className="text-xs text-slate-500">{u.role === 'teacher' ? 'đang giảng dạy' : 'đã ghi danh'}</p>
                        </>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <p className="text-slate-700 dark:text-slate-200">{formatDate(u.createdAt)}</p>
                      <p className="flex items-center gap-1 text-xs text-slate-500" title="Lần đăng nhập gần nhất">
                        <LogIn className="size-3" /> {u.lastLoginAt ? timeAgo(u.lastLoginAt) : 'Chưa đăng nhập'}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      {u.isLocked ? (
                        <div>
                          <Badge tone="red" icon={Lock}>Bị khóa</Badge>
                          {u.lockedReason && <p className="mt-1 max-w-36 truncate text-xs text-slate-400" title={u.lockedReason}>{u.lockedReason}</p>}
                        </div>
                      ) : (
                        <Badge tone="green" dot>Hoạt động</Badge>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {u.role === 'admin' ? (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400"><ShieldCheck className="size-3.5" /> Được bảo vệ</span>
                      ) : u.isLocked ? (
                        <Button size="sm" variant="success-soft" icon={LockOpen} onClick={() => unlock(u)} disabled={pending}>Mở khóa</Button>
                      ) : (
                        <Button size="sm" variant="danger-soft" icon={Lock} onClick={() => { setLockTarget(u); setReason(''); }}>Khóa</Button>
                      )}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
        {!loading && !users.length && <EmptyState icon={UsersRound} title="Không tìm thấy người dùng" description="Thử thay đổi từ khóa hoặc bộ lọc." className="m-6" />}
      </Card>

      <div className="mt-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-sm text-slate-500">Tổng cộng <b className="text-slate-900 dark:text-white">{data?.pagination?.total ?? 0}</b> người dùng</p>
        <Pagination pagination={data?.pagination} onChange={setPage} />
      </div>

      <Modal
        open={Boolean(lockTarget)}
        onClose={() => setLockTarget(null)}
        size="sm"
        icon={UserRoundX}
        title="Khóa tài khoản"
        description="Người dùng bị đăng xuất ngay và không thể đăng nhập cho tới khi được mở khóa."
        footer={
          <>
            <Button variant="outline" onClick={() => setLockTarget(null)}>Hủy</Button>
            <Button type="submit" form="lock-form" variant="danger" icon={Lock} loading={pending}>Khóa tài khoản</Button>
          </>
        }
      >
        {lockTarget && (
          <form id="lock-form" onSubmit={lock} className="space-y-4">
            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-white/5">
              <Avatar name={lockTarget.name} />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{lockTarget.name}</p>
                <p className="text-xs text-slate-500">{lockTarget.email} · {ROLE_LABELS[lockTarget.role]}</p>
              </div>
            </div>
            <Field label="Lý do khóa" hint="Lý do sẽ được lưu lại để tra cứu">
              <Textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Nhập lý do..." maxLength={200} />
            </Field>
            <div className="flex flex-wrap gap-1.5">
              {REASONS.map((r) => (
                <button key={r} type="button" onClick={() => setReason(r)} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-brand-50 hover:text-brand-700 dark:bg-white/5 dark:text-slate-300">
                  {r}
                </button>
              ))}
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

// Tổng quan hệ thống cho Admin: số liệu, biểu đồ, người dùng mới, khóa học đông sinh viên
import { ArrowRight, BookOpen, ClipboardCheck, FolderKanban, Lock, Tags, TrendingUp, UserPlus, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api';
import { Avatar, Badge, Button, Card, PageHeader, PageLoader, SectionTitle, StatCard } from '../../components/ui';
import { useAsync, useTitle } from '../../hooks';
import { ROLE_LABELS, STATUS_LABELS } from '../../utils/constants';
import { formatNumber, timeAgo } from '../../utils/format';

function Donut({ data, size = 168, stroke = 26 }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-slate-100 dark:stroke-white/5" />
      {data.map((d) => {
        const len = (d.value / total) * c;
        const el = (
          <circle
            key={d.label}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={d.color}
            strokeWidth={stroke}
            strokeDasharray={`${Math.max(0, len - 3)} ${c - Math.max(0, len - 3)}`}
            strokeDashoffset={-offset}
            strokeLinecap="butt"
            className="transition-all duration-700"
          />
        );
        offset += len;
        return el;
      })}
    </svg>
  );
}

export default function AdminDashboard() {
  useTitle('Tổng quan hệ thống');
  const { data: s, loading } = useAsync(() => adminApi.stats().then((r) => r.data), []);
  if (loading || !s) return <PageLoader />;

  const roles = [
    { label: ROLE_LABELS.student, value: s.users.byRole.student, color: '#6366f1' },
    { label: ROLE_LABELS.teacher, value: s.users.byRole.teacher, color: '#10b981' },
    { label: ROLE_LABELS.admin, value: s.users.byRole.admin, color: '#f59e0b' },
  ];
  const statuses = [
    { key: 'open', color: 'from-emerald-500 to-teal-500' },
    { key: 'draft', color: 'from-amber-400 to-orange-500' },
    { key: 'closed', color: 'from-slate-400 to-slate-500' },
  ];
  const maxTop = Math.max(1, ...s.topCourses.map((c) => c.students));
  const gradedPct = s.submissions.total ? Math.round((s.submissions.graded / s.submissions.total) * 100) : 0;

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Quản trị hệ thống" title="Tổng quan" description="Số liệu toàn hệ thống được cập nhật theo thời gian thực từ cơ sở dữ liệu." actions={<Button to="/admin/users" icon={UsersRound}>Quản lý người dùng</Button>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={UsersRound} tone="brand" label="Người dùng" value={formatNumber(s.users.total)} hint={`${s.users.locked} tài khoản đang bị khóa`} />
        <StatCard icon={BookOpen} tone="green" label="Khóa học" value={s.courses.total} hint={`${s.courses.byStatus.open} đang mở · ${s.lessons} tài liệu`} />
        <StatCard icon={TrendingUp} tone="sky" label="Lượt ghi danh" value={formatNumber(s.enrollments)} hint={`${s.categories} danh mục khóa học`} />
        <StatCard icon={ClipboardCheck} tone="pink" label="Bài nộp" value={formatNumber(s.submissions.total)} hint={`${gradedPct}% đã được chấm · ${s.assignments} bài tập`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <SectionTitle title="Người dùng theo vai trò" />
          <div className="flex flex-col items-center gap-6 sm:flex-row lg:flex-col">
            <div className="relative shrink-0">
              <Donut data={roles} />
              <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                  <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{s.users.total}</p>
                  <p className="text-xs text-slate-500">tài khoản</p>
                </div>
              </div>
            </div>
            <ul className="w-full space-y-3">
              {roles.map((r) => (
                <li key={r.label} className="flex items-center gap-3 text-sm">
                  <span className="size-3 rounded-full" style={{ background: r.color }} />
                  <span className="flex-1 whitespace-nowrap text-slate-600 dark:text-slate-300">{r.label}</span>
                  <span className="font-bold text-slate-900 dark:text-white">{r.value}</span>
                  <span className="w-10 text-right text-xs text-slate-400">{Math.round((r.value / (s.users.total || 1)) * 100)}%</span>
                </li>
              ))}
              <li className="flex items-center gap-3 border-t border-slate-100 pt-3 text-sm dark:border-white/5">
                <Lock className="size-3.5 text-rose-500" />
                <span className="flex-1 text-slate-600 dark:text-slate-300">Đang bị khóa</span>
                <span className="font-bold text-rose-600">{s.users.locked}</span>
              </li>
            </ul>
          </div>
        </Card>

        <Card className="p-6">
          <SectionTitle title="Trạng thái khóa học" action={<Link to="/admin/courses" className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">Quản lý</Link>} />
          <div className="space-y-5">
            {statuses.map((st) => {
              const v = s.courses.byStatus[st.key];
              const pct = s.courses.total ? (v / s.courses.total) * 100 : 0;
              return (
                <div key={st.key}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">{STATUS_LABELS[st.key]}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{v} <span className="text-xs font-medium text-slate-400">khóa</span></span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-white/5">
                    <div className={`h-full rounded-full bg-linear-to-r ${st.color} transition-all duration-700`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 dark:border-white/5">
              <Link to="/admin/categories" className="rounded-2xl bg-slate-50 p-4 transition-colors hover:bg-brand-50 dark:bg-white/5 dark:hover:bg-brand-500/10">
                <Tags className="size-5 text-brand-600" />
                <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{s.categories}</p>
                <p className="text-xs text-slate-500">Danh mục</p>
              </Link>
              <Link to="/admin/courses" className="rounded-2xl bg-slate-50 p-4 transition-colors hover:bg-brand-50 dark:bg-white/5 dark:hover:bg-brand-500/10">
                <FolderKanban className="size-5 text-emerald-600" />
                <p className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">{s.assignments}</p>
                <p className="text-xs text-slate-500">Bài tập đã giao</p>
              </Link>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <SectionTitle title="Khóa học đông sinh viên" />
          <ol className="space-y-4">
            {s.topCourses.map((c, i) => (
              <li key={c.courseId}>
                <Link to={`/courses/${c.courseId}`} className="group block">
                  <div className="mb-1.5 flex items-center gap-2 text-sm">
                    <span className="grid size-6 place-items-center rounded-lg bg-slate-100 text-xs font-bold text-slate-500 dark:bg-white/5">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate font-semibold text-slate-700 group-hover:text-brand-600 dark:text-slate-200">{c.title}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{c.students}</span>
                  </div>
                  <div className="ml-8 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/5">
                    <div className="h-full rounded-full bg-linear-to-r from-brand-500 to-fuchsia-500" style={{ width: `${(c.students / maxTop) * 100}%` }} />
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between p-6 pb-4">
          <h2 className="flex items-center gap-2 text-lg font-bold"><UserPlus className="size-5 text-brand-600" /> Người dùng mới đăng ký</h2>
          <Button to="/admin/users" variant="ghost" size="sm" iconRight={ArrowRight}>Xem tất cả</Button>
        </div>
        <ul className="divide-y divide-slate-100 dark:divide-white/5">
          {s.recentUsers.map((u) => (
            <li key={u._id} className="flex items-center gap-4 px-6 py-3.5">
              <Avatar name={u.name} size="md" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900 dark:text-white">{u.name}</p>
                <p className="text-sm text-slate-500">{u.email}</p>
              </div>
              <Badge tone={u.role === 'teacher' ? 'green' : u.role === 'admin' ? 'amber' : 'brand'}>{ROLE_LABELS[u.role]}</Badge>
              {u.isLocked && <Badge tone="red" icon={Lock}>Bị khóa</Badge>}
              <span className="hidden w-28 text-right text-xs text-slate-400 sm:block">{timeAgo(u.createdAt)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

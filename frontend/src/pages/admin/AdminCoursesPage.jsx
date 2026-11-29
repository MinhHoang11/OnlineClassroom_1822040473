// Admin quản lý mọi khóa học trên hệ thống: lọc, đổi trạng thái, xóa
import { Eye, FolderKanban, Search, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { adminApi, courseApi } from '../../api';
import { CourseCover, StatusBadge } from '../../components/course';
import { Input, Select } from '../../components/form';
import { useConfirm } from '../../components/Modal';
import { Avatar, Button, Card, EmptyState, PageHeader, Pagination, Skeleton, Tabs } from '../../components/ui';
import { useAction, useAsync, useDebounce, useTitle } from '../../hooks';
import { cn } from '../../utils/cn';
import { STATUS_LABELS } from '../../utils/constants';
import { formatDate } from '../../utils/format';

const STATUS_STYLE = {
  open: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
  draft: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
  closed: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300',
};

export default function AdminCoursesPage() {
  useTitle('Quản lý khóa học');
  const categories = useSelector((s) => s.courses.categories);
  const confirm = useConfirm();
  const [run] = useAction();
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const query = useDebounce(q.trim());

  useEffect(() => setPage(1), [status, category, query]);
  const { data, loading, reload } = useAsync(
    () => adminApi.courses({ status: status || undefined, category: category || undefined, q: query || undefined, page, limit: 8, sort: 'newest' }),
    [status, category, query, page],
  );
  const courses = data?.data || [];

  const changeStatus = async (c, value) => {
    if (await run(() => adminApi.setCourseStatus(c._id, value), { success: `Đã chuyển “${c.title}” sang ${STATUS_LABELS[value]}` })) reload({ silent: true });
  };

  const remove = async (c) => {
    const ok = await confirm({
      title: 'Xóa khóa học khỏi hệ thống?',
      message: `“${c.title}” cùng ${c.lessonCount} tài liệu, ${c.assignmentCount} bài tập và ${c.studentCount} lượt ghi danh sẽ bị xóa vĩnh viễn.`,
      confirmText: 'Xóa khóa học',
      icon: Trash2,
    });
    if (ok && (await run(() => courseApi.remove(c._id)))) reload({ silent: true });
  };

  return (
    <div>
      <PageHeader eyebrow="Quản trị hệ thống" title="Quản lý khóa học" description="Theo dõi mọi khóa học, đổi trạng thái hoặc gỡ khóa học vi phạm." />

      <Card className="mb-6 flex flex-col gap-3 p-3 lg:flex-row lg:items-center">
        <Tabs
          value={status}
          onChange={setStatus}
          tabs={[{ key: '', label: 'Tất cả' }, ...Object.entries(STATUS_LABELS).map(([key, label]) => ({ key, label }))]}
        />
        <div className="flex flex-1 gap-2">
          <div className="flex-1"><Input icon={Search} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên hoặc mã lớp..." /></div>
          <Select value={category} onChange={(e) => setCategory(e.target.value)} className="w-52">
            <option value="">Mọi danh mục</option>
            {categories.map((c) => <option key={c._id} value={c.slug}>{c.name}</option>)}
          </Select>
        </div>
      </Card>

      <Card className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm [&_td]:whitespace-nowrap [&_td]:px-4 [&_th]:whitespace-nowrap [&_th]:px-4">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-white/5 dark:bg-white/[0.02]">
              <th className="px-5 py-3.5">Khóa học</th>
              <th className="px-5 py-3.5">Giảng viên</th>
              <th className="px-5 py-3.5 text-center">Sinh viên</th>
              <th className="px-5 py-3.5">Trạng thái</th>
              <th className="px-5 py-3.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/5">
            {loading && !courses.length
              ? Array.from({ length: 5 }, (_, i) => <tr key={i}><td colSpan={5} className="px-5 py-3"><Skeleton className="h-12" /></td></tr>)
              : courses.map((c) => (
                  <tr key={c._id} className="transition-colors hover:bg-slate-50/60 dark:hover:bg-white/[0.02]">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <CourseCover course={c} size="xs" className="h-11 w-[72px] shrink-0 rounded-xl" />
                        <div className="min-w-0">
                          <p className="max-w-[17rem] truncate font-semibold text-slate-900 dark:text-white" title={c.title}>{c.title}</p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold">
                            <span className="text-slate-400">{c.code}</span>
                            <span className="size-1.5 rounded-full" style={{ background: c.category?.color }} />
                            <span style={{ color: c.category?.color }}>{c.category?.name}</span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar name={c.teacher?.name} size="sm" />
                        <div>
                          <p className="text-slate-700 dark:text-slate-200">{c.teacher?.name}</p>
                          <p className="text-xs text-slate-400">Tạo {formatDate(c.createdAt)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-center">
                      <p className="font-semibold">{c.studentCount}{c.maxStudents ? <span className="font-normal text-slate-400">/{c.maxStudents}</span> : ''}</p>
                      <p className="text-xs text-slate-400">{c.lessonCount} tài liệu</p>
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={c.status}
                        onChange={(e) => changeStatus(c, e.target.value)}
                        className={cn('cursor-pointer rounded-xl border px-2.5 py-1.5 text-xs font-bold outline-none', STATUS_STYLE[c.status])}
                        aria-label="Đổi trạng thái"
                      >
                        {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <Button to={`/courses/${c._id}`} variant="ghost" size="icon-sm" aria-label="Xem" title="Xem chi tiết"><Eye className="size-4" /></Button>
                        <Button variant="ghost" size="icon-sm" className="hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10" onClick={() => remove(c)} aria-label="Xóa" title="Xóa khóa học"><Trash2 className="size-4" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
        {!loading && !courses.length && <EmptyState icon={FolderKanban} title="Không có khóa học phù hợp" className="m-6" />}
      </Card>

      <div className="mt-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="flex items-center gap-2 text-sm text-slate-500">
          Tổng cộng <b className="text-slate-900 dark:text-white">{data?.pagination?.total ?? 0}</b> khóa học
          {status && <StatusBadge status={status} />}
        </p>
        <Pagination pagination={data?.pagination} onChange={setPage} />
      </div>
    </div>
  );
}

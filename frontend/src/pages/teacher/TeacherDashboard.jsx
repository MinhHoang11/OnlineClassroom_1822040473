// Bảng điều khiển giảng viên: thống kê, khóa học của tôi, bài nộp chờ chấm
import { ArrowRight, BookOpen, ClipboardCheck, Eye, FolderOpen, Inbox, Layers, PencilLine, Plus, Settings2, UsersRound } from 'lucide-react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { submissionApi } from '../../api';
import { CourseCover, StatusBadge } from '../../components/course';
import { Avatar, Badge, Button, Card, EmptyState, SectionTitle, Skeleton, StatCard } from '../../components/ui';
import { useAsync, useTitle } from '../../hooks';
import { fetchTeaching } from '../../store/courseSlice';
import { firstName, formatLongDate, greeting, timeAgo } from '../../utils/format';

export default function TeacherDashboard() {
  useTitle('Bảng điều khiển giảng viên');
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const { items: courses, status } = useSelector((s) => s.courses.teaching);
  const { data: pending, loading: loadingPending } = useAsync(() => submissionApi.pending(8).then((r) => r.data), []);

  useEffect(() => {
    dispatch(fetchTeaching());
  }, [dispatch]);

  const sum = (k) => courses.reduce((s, c) => s + (c[k] || 0), 0);
  const openCount = courses.filter((c) => c.status === 'open').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="animate-fade-up">
          <p className="text-sm font-medium capitalize text-slate-500">{formatLongDate()}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
            {greeting()}, <span className="text-gradient">thầy/cô {firstName(user.name)}</span>
          </h1>
          <p className="mt-1.5 text-slate-500 dark:text-slate-400">Bạn có {sum('pendingCount')} bài nộp đang chờ chấm điểm.</p>
        </div>
        <Button to="/teacher/courses/new" icon={Plus}>Tạo khóa học mới</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={BookOpen} tone="brand" label="Khóa học của tôi" value={courses.length} hint={`${openCount} khóa đang mở ghi danh`} />
        <StatCard icon={UsersRound} tone="sky" label="Lượt ghi danh" value={sum('studentCount')} hint="Tổng sinh viên trong các lớp" />
        <StatCard icon={ClipboardCheck} tone="amber" label="Bài nộp chờ chấm" value={sum('pendingCount')} hint={`${sum('assignmentCount')} bài tập đã giao`} />
        <StatCard icon={Layers} tone="green" label="Tài liệu đã đăng" value={sum('lessonCount')} hint="PDF, video và bài đọc" />
      </div>

      <div className="grid gap-6 min-[1360px]:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section>
          <SectionTitle title="Khóa học của tôi" icon={FolderOpen} />
          {status === 'loading' && !courses.length ? (
            <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>
          ) : !courses.length ? (
            <EmptyState icon={BookOpen} title="Bạn chưa có khóa học nào" description="Tạo khóa học đầu tiên để bắt đầu giảng dạy." action={<Button to="/teacher/courses/new" icon={Plus}>Tạo khóa học</Button>} />
          ) : (
            <div className="space-y-3">
              {courses.map((c, i) => (
                <Card key={c._id} className="group flex flex-col gap-4 p-4 transition-all hover:shadow-lg sm:flex-row sm:items-center animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
                  <CourseCover course={c} size="sm" className="aspect-video w-full shrink-0 rounded-xl sm:w-40" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={c.status} />
                      <span className="text-xs font-bold text-slate-400">{c.code}</span>
                      {c.pendingCount > 0 && <Badge tone="red">{c.pendingCount} bài chờ chấm</Badge>}
                    </div>
                    <Link to={`/teacher/courses/${c._id}`} className="mt-1.5 line-clamp-1 block font-bold text-slate-900 hover:text-brand-600 dark:text-white">
                      {c.title}
                    </Link>
                    <div className="mt-2 flex flex-wrap gap-4 text-xs font-medium text-slate-500">
                      <span className="flex items-center gap-1"><UsersRound className="size-3.5" /> {c.studentCount}{c.maxStudents ? `/${c.maxStudents}` : ''} sinh viên</span>
                      <span className="flex items-center gap-1"><Layers className="size-3.5" /> {c.lessonCount} tài liệu</span>
                      <span className="flex items-center gap-1"><ClipboardCheck className="size-3.5" /> {c.assignmentCount} bài tập</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 sm:flex-col sm:items-end">
                    <Button to={`/teacher/courses/${c._id}`} size="sm" icon={Settings2}>Quản lý</Button>
                    <div className="flex gap-1.5">
                      <Button to={`/teacher/courses/${c._id}/edit`} size="icon-sm" variant="outline" aria-label="Sửa" title="Sửa thông tin"><PencilLine className="size-4" /></Button>
                      <Button to={`/courses/${c._id}`} size="icon-sm" variant="outline" aria-label="Xem" title="Xem trang khóa học"><Eye className="size-4" /></Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section>
          <SectionTitle title="Bài nộp chờ chấm" icon={Inbox} />
          <Card className="p-2">
            {loadingPending ? (
              <div className="space-y-2 p-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16" />)}</div>
            ) : !pending?.length ? (
              <div className="px-6 py-12 text-center">
                <ClipboardCheck className="mx-auto size-10 text-emerald-500" />
                <p className="mt-3 font-semibold">Đã chấm hết bài nộp!</p>
                <p className="mt-1 text-sm text-slate-500">Bài nộp mới sẽ xuất hiện tại đây.</p>
              </div>
            ) : (
              <ul>
                {pending.map((s) => (
                  <li key={s._id}>
                    <Link to={`/teacher/assignments/${s.assignment?._id}?submission=${s._id}`} className="group flex items-center gap-3 rounded-2xl p-3 transition-colors hover:bg-slate-50 dark:hover:bg-white/5">
                      <Avatar name={s.student?.name} size="md" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {s.student?.name}
                          {s.isLate && <Badge tone="amber" className="ml-2 align-middle">Trễ</Badge>}
                        </p>
                        <p className="truncate text-xs text-slate-500">{s.assignment?.title}</p>
                        <p className="text-[11px] text-slate-400">{s.course?.code} · {timeAgo(s.submittedAt)}</p>
                      </div>
                      <ArrowRight className="size-4 text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-brand-500" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </section>
      </div>
    </div>
  );
}

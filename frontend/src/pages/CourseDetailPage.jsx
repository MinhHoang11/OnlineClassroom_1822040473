// Chi tiết khóa học: giới thiệu, mục tiêu, đề cương, giảng viên; sinh viên ghi danh tại đây
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  CircleCheck,
  ClipboardList,
  Clock,
  Layers,
  Lock,
  LogIn,
  PencilLine,
  Settings2,
  UsersRound,
  CircleAlert,
  LogOut,
} from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { courseApi } from '../api';
import { getErrorMessage } from '../api/client';
import { CourseCover, LessonTypeIcon, LevelBadge, StatusBadge } from '../components/course';
import Markdown from '../components/Markdown';
import { useConfirm } from '../components/Modal';
import { Avatar, Badge, Button, EmptyState, PageLoader, ProgressBar } from '../components/ui';
import { useAsync, useTitle } from '../hooks';
import { enrollCourse, unenrollCourse } from '../store/enrollmentSlice';
import { toast } from '../store/uiSlice';
import { cn } from '../utils/cn';
import { LESSON_TYPE_LABELS, LEVEL_LABELS } from '../utils/constants';
import { formatDate, formatDuration, shade } from '../utils/format';

export default function CourseDetailPage() {
  const { id } = useParams();
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [busy, setBusy] = useState(false);
  const { data: course, loading, error, reload } = useAsync(() => courseApi.get(id).then((r) => r.data), [id, user?._id]);
  useTitle(course?.title || 'Chi tiết khóa học');

  if (loading) return <PageLoader />;
  if (error || !course) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState icon={CircleAlert} title="Không tìm thấy khóa học" description={getErrorMessage(error)} action={<Button to="/courses">Quay lại danh sách</Button>} />
      </div>
    );
  }

  const color = course.category?.color || '#4f46e5';
  const totalMinutes = course.lessons.reduce((s, l) => s + (l.duration || 0), 0);
  const learnUrl = `/student/courses/${course._id}/learn`;

  const onEnroll = async () => {
    if (!user) return navigate('/login', { state: { from: `/courses/${course._id}` } });
    setBusy(true);
    const res = await dispatch(enrollCourse(course._id));
    setBusy(false);
    if (enrollCourse.fulfilled.match(res)) {
      dispatch(toast.celebrate(res.payload.message, 'Chào mừng bạn vào lớp! 🎉'));
      navigate(learnUrl);
    } else dispatch(toast.error(res.payload));
  };

  const onLeave = async () => {
    const ok = await confirm({
      title: 'Hủy ghi danh khóa học?',
      message: 'Tiến độ học tập và toàn bộ bài đã nộp của bạn trong khóa học này sẽ bị xóa.',
      confirmText: 'Hủy ghi danh',
      icon: LogOut,
    });
    if (!ok) return;
    const res = await dispatch(unenrollCourse(course._id));
    if (unenrollCourse.fulfilled.match(res)) {
      dispatch(toast.success(res.payload.message));
      reload({ silent: true });
    } else dispatch(toast.error(res.payload));
  };

  let action;
  if (course.canManage) {
    action = user?.role === 'teacher' ? (
      <Button to={`/teacher/courses/${course._id}`} size="lg" className="w-full" icon={Settings2}>Quản lý khóa học</Button>
    ) : (
      <Button to="/admin/courses" size="lg" variant="secondary" className="w-full" icon={Settings2}>Quản lý trong trang Admin</Button>
    );
  } else if (course.isEnrolled) {
    action = (
      <div className="space-y-3">
        <div className="rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
          <div className="mb-2 flex justify-between text-sm font-semibold text-emerald-800 dark:text-emerald-300">
            <span>Tiến độ của bạn</span>
            <span>{course.enrollment?.progress ?? 0}%</span>
          </div>
          <ProgressBar value={course.enrollment?.progress ?? 0} />
        </div>
        <Button to={learnUrl} size="lg" className="w-full" iconRight={ArrowRight}>Vào học ngay</Button>
        <button type="button" onClick={onLeave} className="w-full text-center text-xs font-semibold text-slate-400 hover:text-rose-600">
          Hủy ghi danh
        </button>
      </div>
    );
  } else if (!user) {
    action = <Button size="lg" className="w-full" icon={LogIn} onClick={onEnroll}>Đăng nhập để ghi danh</Button>;
  } else if (user.role !== 'student') {
    action = <p className="rounded-2xl bg-slate-100 p-4 text-center text-sm text-slate-500 dark:bg-white/5">Chỉ tài khoản Sinh viên mới ghi danh khóa học.</p>;
  } else if (course.status !== 'open') {
    action = <p className="rounded-2xl bg-amber-50 p-4 text-center text-sm font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">Khóa học hiện không mở ghi danh.</p>;
  } else if (course.isFull) {
    action = <p className="rounded-2xl bg-rose-50 p-4 text-center text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">Khóa học đã đủ sĩ số.</p>;
  } else {
    action = <Button size="lg" className="w-full" loading={busy} onClick={onEnroll} iconRight={ArrowRight}>Ghi danh ngay</Button>;
  }

  const facts = [
    { icon: Layers, label: 'Bài học', value: `${course.lessonCount} bài` },
    { icon: Clock, label: 'Thời lượng', value: formatDuration(totalMinutes) || '—' },
    { icon: ClipboardList, label: 'Bài tập', value: `${course.assignmentCount} bài` },
    { icon: UsersRound, label: 'Sĩ số', value: course.maxStudents ? `${course.studentCount}/${course.maxStudents}` : `${course.studentCount} (không giới hạn)` },
    { icon: CalendarDays, label: 'Thời gian', value: course.startDate ? `${formatDate(course.startDate)} – ${formatDate(course.endDate)}` : '—' },
  ];

  return (
    <div className={cn(!user && 'pb-16')}>
      {/* Banner */}
      <div
        className={cn('relative overflow-hidden text-white', user ? 'rounded-[2rem]' : '')}
        style={{ background: `linear-gradient(120deg, ${shade(color, -0.55)} 0%, ${shade(color, -0.3)} 45%, ${color} 100%)` }}
      >
        <div className="absolute inset-0 bg-dots opacity-15" />
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-2xl" />
        <div className={cn('relative grid gap-8 px-6 py-10 sm:px-10 lg:grid-cols-[1fr_360px]', !user && 'mx-auto max-w-7xl lg:px-8')}>
          <div className="animate-fade-up lg:pr-6">
            <nav className="flex items-center gap-1.5 text-sm text-white/70">
              <Link to="/courses" className="hover:text-white">Khóa học</Link>
              <ChevronRight className="size-4" />
              <span className="text-white/90">{course.category?.name}</span>
            </nav>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur">{course.code}</span>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur">{LEVEL_LABELS[course.level]}</span>
              {course.status !== 'open' && <StatusBadge status={course.status} />}
            </div>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">{course.title}</h1>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-white/80">{course.summary}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/85">
              <span className="flex items-center gap-2">
                <Avatar name={course.teacher?.name} size="sm" ring />
                <span>
                  Giảng viên <b className="text-white">{course.teacher?.name}</b>
                </span>
              </span>
              <span className="flex items-center gap-1.5"><UsersRound className="size-4" /> {course.studentCount} sinh viên</span>
              <span className="flex items-center gap-1.5"><PencilLine className="size-4" /> Cập nhật {formatDate(course.updatedAt)}</span>
            </div>
          </div>
          <div className="hidden lg:block" />
        </div>
      </div>

      <div className={cn('grid gap-8 lg:grid-cols-[1fr_360px]', user ? 'mt-8' : 'mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8')}>
        {/* Thẻ ghi danh (dính khi cuộn) */}
        <aside className="lg:order-2">
          <div className="card overflow-hidden lg:sticky lg:top-24 lg:-mt-64">
            <CourseCover course={course} className="aspect-video" />
            <div className="space-y-5 p-6">
              {action}
              <ul className="space-y-3 border-t border-slate-100 pt-5 dark:border-white/5">
                {facts.map((f) => (
                  <li key={f.label} className="flex items-center gap-3 text-sm">
                    <span className="grid size-9 place-items-center rounded-xl bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400">
                      <f.icon className="size-4" />
                    </span>
                    <span className="whitespace-nowrap text-slate-500">{f.label}</span>
                    <span className="ml-auto text-right font-semibold text-slate-800 dark:text-slate-200">{f.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        <div className="min-w-0 space-y-8 lg:order-1">
          {course.outcomes?.length > 0 && (
            <section className="card p-6 sm:p-8">
              <h2 className="text-xl font-bold">Bạn sẽ học được gì?</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {course.outcomes.map((o) => (
                  <li key={o} className="flex gap-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    <CircleCheck className="mt-0.5 size-5 shrink-0 text-emerald-500" />
                    {o}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="card p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 className="text-xl font-bold">Nội dung khóa học</h2>
              <p className="text-sm text-slate-500">
                {course.lessonCount} bài học{totalMinutes ? ` · ${formatDuration(totalMinutes)}` : ''}
              </p>
            </div>
            {course.lessons.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">Giảng viên chưa đăng tài liệu.</p>
            ) : (
              <ol className="mt-5 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-100 dark:divide-white/5 dark:border-white/5">
                {course.lessons.map((l, i) => {
                  const open = course.isEnrolled || course.canManage;
                  const done = course.enrollment?.completedLessons?.includes(l._id);
                  const Row = open && course.isEnrolled ? Link : 'div';
                  return (
                    <li key={l._id}>
                      <Row
                        {...(Row === Link && { to: `${learnUrl}?lesson=${l._id}` })}
                        className={cn('flex items-center gap-4 px-4 py-3.5 transition-colors', Row === Link && 'hover:bg-slate-50 dark:hover:bg-white/[0.03]')}
                      >
                        <span className="w-6 text-center text-sm font-bold text-slate-300 dark:text-slate-600">{String(i + 1).padStart(2, '0')}</span>
                        <LessonTypeIcon type={l.type} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-slate-800 dark:text-slate-200">{l.title}</span>
                          <span className="text-xs text-slate-500">
                            {LESSON_TYPE_LABELS[l.type]}
                            {l.duration ? ` · ${formatDuration(l.duration)}` : ''}
                          </span>
                        </span>
                        {done ? <CircleCheck className="size-5 text-emerald-500" /> : !open && <Lock className="size-4 text-slate-300 dark:text-slate-600" />}
                      </Row>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          <section className="card p-6 sm:p-8">
            <h2 className="mb-4 text-xl font-bold">Mô tả khóa học</h2>
            <Markdown>{course.description}</Markdown>
            <div className="mt-6 flex flex-wrap gap-2">
              <LevelBadge level={course.level} />
              <Badge tone="brand">{course.category?.name}</Badge>
            </div>
          </section>

          <section className="card p-6 sm:p-8">
            <h2 className="mb-5 text-xl font-bold">Giảng viên</h2>
            <div className="flex gap-4">
              <Avatar name={course.teacher?.name} size="lg" />
              <div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{course.teacher?.name}</p>
                <p className="text-sm text-slate-500">{course.teacher?.email}</p>
                {course.teacher?.bio && <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{course.teacher.bio}</p>}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

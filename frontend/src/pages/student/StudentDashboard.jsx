// Bảng điều khiển sinh viên: tiếp tục học, hạn nộp sắp tới, khóa học của tôi, chứng nhận
import { ArrowRight, Award, BookOpen, CalendarClock, CircleCheck, ClipboardList, Compass, Play, Star, Trophy } from 'lucide-react';
import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { assignmentApi, submissionApi } from '../../api';
import { CourseCard, CourseCover, LessonTypeIcon } from '../../components/course';
import { Badge, Button, Card, EmptyState, ProgressRing, SectionTitle, Skeleton, StatCard } from '../../components/ui';
import { useAsync, useTitle } from '../../hooks';
import { cn } from '../../utils/cn';
import { firstName, formatDate, formatLongDate, formatScore, greeting, timeLeft } from '../../utils/format';

export default function StudentDashboard() {
  useTitle('Bảng điều khiển');
  const user = useSelector((s) => s.auth.user);
  const { items: enrollments, loaded } = useSelector((s) => s.enrollments);
  const { data: upcoming, loading: loadingUpcoming } = useAsync(() => assignmentApi.upcoming().then((r) => r.data), []);
  const { data: grades } = useAsync(() => submissionApi.mine().then((r) => r.data), []);

  const stats = useMemo(() => {
    const graded = (grades || []).flatMap((g) => g.items.filter((i) => i.submission?.status === 'graded'));
    const avg = graded.length ? graded.reduce((s, i) => s + (i.submission.score / i.assignment.maxScore) * 10, 0) / graded.length : null;
    return {
      lessons: enrollments.reduce((s, e) => s + (e.completedLessons?.length || 0), 0),
      completed: enrollments.filter((e) => e.progress === 100).length,
      graded: graded.length,
      avg,
    };
  }, [enrollments, grades]);

  const current = useMemo(() => {
    const active = enrollments.filter((e) => e.progress < 100);
    return [...(active.length ? active : enrollments)].sort((a, b) => new Date(b.lastAccessedAt || 0) - new Date(a.lastAccessedAt || 0))[0];
  }, [enrollments]);
  const finished = enrollments.filter((e) => e.progress === 100);
  const urgent = (upcoming || []).filter((a) => timeLeft(a.dueDate).urgent || a.isOverdue).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="animate-fade-up">
          <p className="text-sm font-medium capitalize text-slate-500">{formatLongDate()}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
            {greeting()}, <span className="text-gradient">{firstName(user.name)}</span> 👋
          </h1>
          <p className="mt-1.5 text-slate-500 dark:text-slate-400">Hôm nay bạn muốn học gì? Hãy tiếp tục giữ vững phong độ nhé!</p>
        </div>
        <Button to="/courses" variant="outline" icon={Compass}>Tìm khóa học mới</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={BookOpen} label="Khóa học đang học" value={enrollments.length} hint={`${stats.completed} khóa đã hoàn thành`} tone="brand" />
        <StatCard icon={CircleCheck} label="Bài học đã hoàn thành" value={stats.lessons} hint="Cộng dồn tất cả khóa học" tone="green" />
        <StatCard icon={ClipboardList} label="Bài tập cần nộp" value={upcoming?.length ?? '—'} hint={urgent ? `${urgent} bài sắp hết hạn hoặc quá hạn` : 'Không có bài gấp'} tone="amber" />
        <StatCard icon={Star} label="Điểm trung bình" value={stats.avg === null ? '—' : formatScore(Math.round(stats.avg * 100) / 100)} hint={`Thang 10 · ${stats.graded} bài đã chấm`} tone="pink" />
      </div>

      {!loaded ? (
        <Skeleton className="h-56 w-full rounded-3xl" />
      ) : enrollments.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="Bạn chưa ghi danh khóa học nào"
          description="Khám phá các khóa học đang mở và ghi danh để bắt đầu học."
          action={<Button to="/courses" iconRight={ArrowRight}>Khám phá khóa học</Button>}
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          {current && (
            <div className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-slate-900 via-brand-950 to-violet-950 p-6 text-white shadow-xl sm:p-7">
              <div className="absolute inset-0 bg-dots opacity-10" />
              <div className="absolute -right-16 -top-16 size-72 rounded-full bg-brand-500/30 blur-3xl" />
              <div className="relative flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Badge tone="glass" icon={Play}>Tiếp tục học</Badge>
                  <h2 className="mt-3 line-clamp-2 text-2xl font-bold leading-snug text-white">{current.course.title}</h2>
                  <p className="mt-1 text-sm text-slate-400">{current.course.code} · {current.course.teacher?.name}</p>
                </div>
                <ProgressRing value={current.progress} size={92} stroke={9} className="[&_circle:first-of-type]:stroke-white/10">
                  <div>
                    <p className="text-xl font-extrabold text-white">{current.progress}%</p>
                    <p className="text-[10px] text-slate-400">hoàn thành</p>
                  </div>
                </ProgressRing>
              </div>
              <div className="relative mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
                <CourseCover course={current.course} size="sm" className="aspect-video w-full shrink-0 rounded-2xl shadow-2xl ring-1 ring-white/10 sm:w-48" />
                <div className="min-w-0 flex-1 space-y-4">
                  {current.lastLesson && (
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Bài học tiếp theo</p>
                      <p className="mt-1.5 flex items-center gap-2.5 text-sm font-semibold text-white">
                        <LessonTypeIcon type={current.lastLesson.type} size="sm" className="size-7 rounded-lg" />
                        <span className="truncate">{current.lastLesson.title}</span>
                      </p>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-4">
                    <Button to={`/student/courses/${current.course._id}/learn`} variant="white" icon={Play}>
                      Học tiếp ngay
                    </Button>
                    <span className="text-sm text-slate-300">
                      Đã học {current.completedLessons.length}/{current.course.lessonCount} bài
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <Card className="p-6">
            <SectionTitle title="Sắp đến hạn" icon={CalendarClock} action={<Link to="/student/grades" className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">Xem tất cả</Link>} />
            {loadingUpcoming ? (
              <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>
            ) : !upcoming?.length ? (
              <div className="py-8 text-center">
                <Trophy className="mx-auto size-10 text-emerald-500" />
                <p className="mt-2 font-semibold">Tuyệt vời! Bạn đã nộp hết bài tập.</p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {upcoming.slice(0, 5).map((a) => {
                  const t = timeLeft(a.dueDate);
                  const d = new Date(a.dueDate);
                  return (
                    <li key={a._id}>
                      <Link to={`/student/assignments/${a._id}`} className="flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-slate-50 dark:hover:bg-white/5">
                        <div className={cn('flex w-12 shrink-0 flex-col items-center rounded-xl py-1.5', t.overdue ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/10' : t.urgent ? 'bg-amber-50 text-amber-600 dark:bg-amber-500/10' : 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300')}>
                          <span className="text-[10px] font-bold uppercase">Th{d.getMonth() + 1}</span>
                          <span className="text-lg font-extrabold leading-none">{d.getDate()}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-sm font-semibold text-slate-800 dark:text-slate-200">{a.title}</p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs">
                            <span className="font-semibold text-slate-500">{a.course?.code}</span>
                            <span className="text-slate-300">•</span>
                            <span className={cn('font-semibold', t.overdue ? 'text-rose-600' : t.urgent ? 'text-amber-600' : 'text-emerald-600')}>{t.text}</span>
                          </p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      )}

      {enrollments.length > 0 && (
        <section>
          <SectionTitle title="Khóa học của tôi" icon={BookOpen} />
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {enrollments.map((e, i) => (
              <CourseCard
                key={e._id}
                course={e.course}
                progress={e.progress}
                to={`/student/courses/${e.course._id}/learn`}
                style={{ animationDelay: `${i * 60}ms` }}
                footer={
                  <p className="mt-3 flex items-center justify-between text-xs text-slate-500">
                    <span>Ghi danh {formatDate(e.enrolledAt)}</span>
                    <span>{e.gradedCount}/{e.course.assignmentCount} bài đã chấm</span>
                  </p>
                }
              />
            ))}
          </div>
        </section>
      )}

      {finished.length > 0 && (
        <section>
          <SectionTitle title="Chứng nhận của tôi" icon={Award} />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {finished.map((e) => (
              <Link
                key={e._id}
                to={`/student/certificates/${e.course._id}`}
                className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-amber-200 bg-linear-to-br from-amber-50 via-white to-orange-50 p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-amber-500/20 dark:from-amber-500/10 dark:via-slate-900 dark:to-orange-500/10"
              >
                <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/30 transition-transform group-hover:rotate-[-8deg]">
                  <Award className="size-7" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-600">Giấy chứng nhận</p>
                  <p className="truncate font-bold text-slate-900 dark:text-white">{e.course.title}</p>
                  <p className="text-xs text-slate-500">Hoàn thành {formatDate(e.completedAt)}</p>
                </div>
                <ArrowRight className="ml-auto size-5 shrink-0 text-amber-500 transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

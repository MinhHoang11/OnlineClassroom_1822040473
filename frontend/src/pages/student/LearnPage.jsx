// Không gian học tập: danh sách bài học bên trái, nội dung (video / PDF / bài đọc) bên phải
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Award,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  ClipboardList,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Layers,
  ListChecks,
  Lock,
  PanelLeft,
  Undo2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { courseApi, downloadFile, fetchBlob, lessonApi } from '../../api';
import { getErrorMessage } from '../../api/client';
import { LessonTypeIcon } from '../../components/course';
import { ThemeToggle } from '../../components/layout/common';
import Markdown from '../../components/Markdown';
import { Badge, Button, EmptyState, PageLoader, ProgressBar, ProgressRing, Skeleton, Spinner, Tabs } from '../../components/ui';
import { useAction, useAsync, useTitle } from '../../hooks';
import { updateEnrollmentProgress } from '../../store/enrollmentSlice';
import { toast } from '../../store/uiSlice';
import { cn } from '../../utils/cn';
import { LESSON_TYPE_LABELS } from '../../utils/constants';
import { formatDuration, formatScore, formatSize, timeLeft, youtubeId } from '../../utils/format';

function celebrate() {
  const end = Date.now() + 1200;
  const colors = ['#6366f1', '#a855f7', '#ec4899', '#10b981', '#f59e0b'];
  (function frame() {
    confetti({ particleCount: 6, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors });
    confetti({ particleCount: 6, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
  confetti({ particleCount: 160, spread: 100, origin: { y: 0.45 }, colors });
}

function PdfViewer({ lesson }) {
  const [url, setUrl] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    let href;
    let alive = true;
    setUrl(null);
    setError(null);
    fetchBlob(lessonApi.fileUrl(lesson._id), { inline: true })
      .then((blob) => {
        href = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
        if (alive) setUrl(href);
      })
      .catch((err) => alive && setError(getErrorMessage(err)));
    return () => {
      alive = false;
      if (href) URL.revokeObjectURL(href);
    };
  }, [lesson._id]);

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-4 py-3 dark:border-white/5">
        <div className="grid size-10 place-items-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
          <FileText className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{lesson.file?.originalName}</p>
          <p className="text-xs text-slate-500">PDF · {formatSize(lesson.file?.size)}</p>
        </div>
        {url && (
          <Button href={url} target="_blank" rel="noreferrer" variant="ghost" size="sm" icon={ExternalLink}>
            Mở tab mới
          </Button>
        )}
        <Button size="sm" icon={Download} onClick={() => downloadFile(lessonApi.fileUrl(lesson._id), lesson.file?.originalName)}>
          Tải xuống
        </Button>
      </div>
      <div className="h-[75vh] bg-slate-100 dark:bg-slate-950">
        {error ? (
          <p className="p-10 text-center text-sm text-rose-600">{error}</p>
        ) : url ? (
          <iframe title={lesson.title} src={`${url}#navpanes=0&view=FitH`} className="size-full" />
        ) : (
          <div className="grid size-full place-items-center"><Spinner /></div>
        )}
      </div>
    </div>
  );
}

function LessonContent({ lesson }) {
  if (lesson.type === 'video') {
    const id = youtubeId(lesson.videoUrl);
    return id ? (
      <div className="overflow-hidden rounded-3xl bg-black shadow-2xl shadow-slate-900/20 ring-1 ring-black/5">
        <iframe
          title={lesson.title}
          className="aspect-video w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    ) : (
      <div className="card flex flex-col items-center gap-4 p-10 text-center">
        <LessonTypeIcon type="video" />
        <p className="font-semibold">Video được lưu ở trang bên ngoài</p>
        <Button href={lesson.videoUrl} target="_blank" rel="noreferrer" icon={ExternalLink}>Mở video</Button>
      </div>
    );
  }
  if (lesson.type === 'pdf') return <PdfViewer lesson={lesson} />;
  return (
    <article className="card px-6 py-8 sm:px-10">
      <Markdown>{lesson.content}</Markdown>
    </article>
  );
}

export default function LearnPage() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const dispatch = useDispatch();
  const [sidebar, setSidebar] = useState(true);
  const [tab, setTab] = useState('lessons');
  const [run, marking] = useAction();

  const { data: course, error: courseError } = useAsync(() => courseApi.get(id).then((r) => r.data), [id]);
  const { data: lessons, setData: setLessons, error: lessonsError } = useAsync(() => courseApi.lessons(id).then((r) => r.data), [id]);
  const { data: assignments } = useAsync(() => courseApi.assignments(id).then((r) => r.data).catch(() => []), [id]);
  const [progress, setProgress] = useState(null);
  useTitle(course ? `Học: ${course.title}` : 'Đang học');

  const lessonId = params.get('lesson') || course?.enrollment?.lastLesson || lessons?.[0]?._id;
  const { data: lesson, loading: lessonLoading } = useAsync(
    () => (lessonId ? lessonApi.get(lessonId).then((r) => r.data) : Promise.resolve(null)),
    [lessonId],
  );

  const index = useMemo(() => lessons?.findIndex((l) => l._id === lessonId) ?? -1, [lessons, lessonId]);
  const prev = index > 0 ? lessons[index - 1] : null;
  const next = lessons && index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null;
  const done = lessons?.filter((l) => l.completed).length ?? 0;
  const pct = progress ?? course?.enrollment?.progress ?? 0;
  const completed = lessons?.[index]?.completed;

  const open = (l) => {
    setParams({ lesson: l._id }, { replace: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (window.innerWidth < 1024) setSidebar(false);
  };

  const toggleComplete = async () => {
    const res = await run(() => (completed ? lessonApi.uncomplete(lessonId) : lessonApi.complete(lessonId)), { success: () => null });
    if (!res) return;
    const enrollment = res.data;
    setLessons((ls) => ls.map((l) => (l._id === lessonId ? { ...l, completed: !completed } : l)));
    setProgress(enrollment.progress);
    dispatch(updateEnrollmentProgress(enrollment));
    if (enrollment.progress === 100 && !completed) {
      celebrate();
      dispatch(toast.celebrate('Bạn đã hoàn thành toàn bộ bài học. Giấy chứng nhận đã sẵn sàng!', 'Chúc mừng! 🎓'));
    } else if (!completed) {
      dispatch(toast.success(next ? 'Tuyệt! Chuyển sang bài tiếp theo nhé.' : 'Đã đánh dấu hoàn thành bài học.'));
      if (next) open(next);
    }
  };

  if (courseError || lessonsError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24">
        <EmptyState
          icon={Lock}
          title="Bạn chưa thể vào lớp học này"
          description={getErrorMessage(lessonsError || courseError)}
          action={<Button to={`/courses/${id}`}>Xem trang khóa học</Button>}
        />
      </div>
    );
  }
  if (!course || !lessons) return <PageLoader label="Đang mở lớp học..." />;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Thanh trên */}
      <header className="glass sticky top-0 z-30 border-b">
        <div className="flex h-16 items-center gap-3 px-3 sm:px-5">
          <Button to="/student" variant="ghost" size="icon" aria-label="Về bảng điều khiển">
            <ArrowLeft className="size-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setSidebar((s) => !s)} aria-label="Ẩn/hiện danh sách bài học">
            <PanelLeft className="size-5" />
          </Button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-slate-900 dark:text-white sm:text-base">{course.title}</p>
            <p className="text-xs text-slate-500">{course.code} · {course.teacher?.name}</p>
          </div>
          <div className="hidden w-56 items-center gap-3 md:flex">
            <ProgressBar value={pct} className="flex-1" />
            <span className="text-sm font-bold tabular-nums text-slate-700 dark:text-slate-200">{pct}%</span>
          </div>
          {pct === 100 && (
            <Button to={`/student/certificates/${course._id}`} size="sm" className="hidden bg-linear-to-r from-amber-500 to-orange-500 shadow-amber-500/30 sm:inline-flex" icon={Award}>
              Chứng nhận
            </Button>
          )}
          <ThemeToggle />
        </div>
      </header>

      <div className="flex">
        {/* Danh sách bài học */}
        <aside
          className={cn(
            'fixed inset-y-16 left-0 z-20 w-[340px] max-w-[88vw] border-r border-slate-200/70 bg-white transition-transform duration-300 dark:border-white/5 dark:bg-slate-900 lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)]',
            sidebar ? 'translate-x-0' : '-translate-x-full lg:hidden',
          )}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center gap-4 border-b border-slate-100 p-5 dark:border-white/5">
              <ProgressRing value={pct} size={58} stroke={6} />
              <div>
                <p className="font-bold text-slate-900 dark:text-white">Tiến độ khóa học</p>
                <p className="text-sm text-slate-500">{done}/{lessons.length} bài học đã hoàn thành</p>
              </div>
            </div>
            <div className="px-4 pt-4">
              <Tabs
                value={tab}
                onChange={setTab}
                tabs={[
                  { key: 'lessons', label: 'Bài học', icon: Layers, count: lessons.length },
                  { key: 'assignments', label: 'Bài tập', icon: ClipboardList, count: assignments?.length ?? 0 },
                ]}
              />
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              {tab === 'lessons' ? (
                <ol className="space-y-1">
                  {lessons.map((l, i) => {
                    const active = l._id === lessonId;
                    return (
                      <li key={l._id}>
                        <button
                          type="button"
                          onClick={() => open(l)}
                          className={cn(
                            'group flex w-full items-start gap-3 rounded-2xl px-3 py-3 text-left transition-all',
                            active ? 'bg-brand-50 ring-1 ring-brand-200 dark:bg-brand-500/10 dark:ring-brand-500/30' : 'hover:bg-slate-50 dark:hover:bg-white/5',
                          )}
                        >
                          <span
                            className={cn(
                              'mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold',
                              l.completed ? 'bg-emerald-500 text-white' : active ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400',
                            )}
                          >
                            {l.completed ? <CircleCheck className="size-4" /> : i + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className={cn('block text-sm font-semibold leading-snug', active ? 'text-brand-800 dark:text-brand-200' : 'text-slate-700 dark:text-slate-200')}>{l.title}</span>
                            <span className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                              <LessonTypeIcon type={l.type} size="sm" className="size-5 rounded-md [&_svg]:size-3" />
                              {LESSON_TYPE_LABELS[l.type]}
                              {l.duration ? ` · ${formatDuration(l.duration)}` : ''}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              ) : !assignments?.length ? (
                <p className="p-6 text-center text-sm text-slate-500">Khóa học chưa có bài tập.</p>
              ) : (
                <ul className="space-y-2">
                  {assignments.map((a) => {
                    const t = timeLeft(a.dueDate);
                    const s = a.mySubmission;
                    return (
                      <li key={a._id}>
                        <Link to={`/student/assignments/${a._id}`} className="block rounded-2xl border border-slate-100 p-3.5 transition-all hover:border-brand-200 hover:shadow-md dark:border-white/5 dark:hover:border-brand-500/30">
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{a.title}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            {s?.status === 'graded' ? (
                              <Badge tone="green">Điểm {formatScore(s.score)}/{a.maxScore}</Badge>
                            ) : s ? (
                              <Badge tone="sky">Đã nộp</Badge>
                            ) : (
                              <Badge tone={t.overdue ? 'red' : t.urgent ? 'amber' : 'slate'}>{t.text}</Badge>
                            )}
                            {s?.isLate && <Badge tone="amber">Nộp trễ</Badge>}
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </aside>

        {/* Nội dung bài học */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-8">
          <div className="mx-auto max-w-5xl">
            {!lesson && lessonLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-8 w-2/3" />
                <Skeleton className="aspect-video w-full rounded-3xl" />
              </div>
            ) : !lesson ? (
              <EmptyState icon={Layers} title="Khóa học chưa có bài học" description="Giảng viên sẽ sớm cập nhật nội dung." />
            ) : (
              <div key={lesson._id} className="animate-fade-up">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                      <Badge tone={lesson.type === 'pdf' ? 'red' : lesson.type === 'video' ? 'sky' : 'green'}>{LESSON_TYPE_LABELS[lesson.type]}</Badge>
                      <span>Bài {index + 1}/{lessons.length}</span>
                      {lesson.duration > 0 && (
                        <span className="flex items-center gap-1"><Clock className="size-3.5" /> {formatDuration(lesson.duration)}</span>
                      )}
                    </div>
                    <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{lesson.title}</h1>
                    {lesson.description && <p className="mt-2 text-slate-500 dark:text-slate-400">{lesson.description}</p>}
                  </div>
                  {completed && <Badge tone="green" icon={CircleCheck} className="self-start px-3 py-1 text-sm">Đã hoàn thành</Badge>}
                </div>

                {lessonLoading ? <Skeleton className="aspect-video w-full rounded-3xl" /> : <LessonContent lesson={lesson} />}

                <div className="mt-8 flex flex-col-reverse items-stretch gap-3 rounded-3xl border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center dark:border-white/10 dark:bg-slate-900">
                  <Button variant="ghost" icon={ChevronLeft} disabled={!prev} onClick={() => prev && open(prev)}>
                    Bài trước
                  </Button>
                  <div className="flex-1 sm:text-center">
                    <Button
                      size="lg"
                      variant={completed ? 'success-soft' : 'primary'}
                      loading={marking}
                      icon={completed ? Undo2 : ListChecks}
                      onClick={toggleComplete}
                      className="w-full sm:w-auto"
                    >
                      {completed ? 'Bỏ đánh dấu hoàn thành' : 'Đánh dấu đã học xong'}
                    </Button>
                  </div>
                  <Button variant="ghost" iconRight={ChevronRight} disabled={!next} onClick={() => next && open(next)}>
                    Bài tiếp theo
                  </Button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

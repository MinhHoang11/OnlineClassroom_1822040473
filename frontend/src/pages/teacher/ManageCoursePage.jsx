// Trang quản lý một khóa học của giảng viên: tài liệu, bài tập, sinh viên
import {
  ArrowDown,
  ArrowUp,
  CalendarClock,
  ClipboardCheck,
  ClipboardList,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Layers,
  PencilLine,
  Plus,
  Search,
  Trash2,
  UserMinus,
  UsersRound,
  CircleAlert,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { courseApi, downloadFile, lessonApi, assignmentApi } from '../../api';
import { getErrorMessage } from '../../api/client';
import { CourseCover, LessonTypeIcon, StatusBadge } from '../../components/course';
import { Input } from '../../components/form';
import { useConfirm } from '../../components/Modal';
import { Avatar, Badge, Button, Card, EmptyState, PageLoader, ProgressBar, Skeleton, Tabs } from '../../components/ui';
import { useAction, useAsync, useTitle } from '../../hooks';
import { fetchTeaching } from '../../store/courseSlice';
import { cn } from '../../utils/cn';
import { LESSON_TYPE_LABELS, SUBMISSION_TYPE_LABELS } from '../../utils/constants';
import { formatDate, formatDateTime, formatDuration, formatScore, formatSize, timeAgo, timeLeft } from '../../utils/format';
import AssignmentModal from './AssignmentModal';
import LessonModal from './LessonModal';

function LessonsTab({ course, lessons, setLessons, reload }) {
  const confirm = useConfirm();
  const [run] = useAction();
  const [modal, setModal] = useState({ open: false, lesson: null });
  const [loadingEdit, setLoadingEdit] = useState(null);

  const edit = async (l) => {
    setLoadingEdit(l._id);
    try {
      const { data } = await lessonApi.get(l._id);
      setModal({ open: true, lesson: data });
    } finally {
      setLoadingEdit(null);
    }
  };

  const move = async (i, dir) => {
    const next = [...lessons];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setLessons(next.map((l, k) => ({ ...l, order: k + 1 })));
    await run(() => courseApi.reorderLessons(course._id, next.map((l) => l._id)), { success: () => null });
  };

  const remove = async (l) => {
    const ok = await confirm({ title: 'Xóa tài liệu?', message: `“${l.title}” sẽ bị xóa vĩnh viễn, tiến độ của sinh viên được tính lại.`, confirmText: 'Xóa tài liệu', icon: Trash2 });
    if (ok && (await run(() => lessonApi.remove(l._id)))) reload();
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">
          {lessons.length} tài liệu · tổng {formatDuration(lessons.reduce((s, l) => s + (l.duration || 0), 0)) || '0 phút'}
        </p>
        <Button icon={Plus} onClick={() => setModal({ open: true, lesson: null })}>Thêm tài liệu</Button>
      </div>
      {!lessons.length ? (
        <EmptyState icon={Layers} title="Chưa có tài liệu nào" description="Thêm tệp PDF, link video hoặc bài đọc cho sinh viên." action={<Button icon={Plus} onClick={() => setModal({ open: true, lesson: null })}>Thêm tài liệu đầu tiên</Button>} />
      ) : (
        <Card className="divide-y divide-slate-100 overflow-hidden dark:divide-white/5">
          {lessons.map((l, i) => (
            <div key={l._id} className="group flex items-center gap-4 p-4 transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
              <span className="w-6 text-center text-sm font-bold text-slate-300 dark:text-slate-600">{i + 1}</span>
              <LessonTypeIcon type={l.type} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900 dark:text-white">{l.title}</p>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {LESSON_TYPE_LABELS[l.type]}
                  {l.duration ? ` · ${formatDuration(l.duration)}` : ''}
                  {l.type === 'pdf' && l.file && ` · ${l.file.originalName} (${formatSize(l.file.size)})`}
                  {l.type === 'video' && ` · ${l.videoUrl}`}
                  {' · '}Đăng {formatDate(l.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-1 opacity-100 transition-opacity lg:opacity-60 lg:group-hover:opacity-100">
                <Button variant="ghost" size="icon-sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Lên" title="Chuyển lên"><ArrowUp className="size-4" /></Button>
                <Button variant="ghost" size="icon-sm" disabled={i === lessons.length - 1} onClick={() => move(i, 1)} aria-label="Xuống" title="Chuyển xuống"><ArrowDown className="size-4" /></Button>
                {l.type === 'pdf' && <Button variant="ghost" size="icon-sm" onClick={() => downloadFile(lessonApi.fileUrl(l._id), l.file?.originalName)} aria-label="Tải" title="Tải tệp"><Download className="size-4" /></Button>}
                {l.type === 'video' && <Button variant="ghost" size="icon-sm" href={l.videoUrl} target="_blank" rel="noreferrer" aria-label="Mở video" title="Mở video"><ExternalLink className="size-4" /></Button>}
                <Button variant="ghost" size="icon-sm" loading={loadingEdit === l._id} onClick={() => edit(l)} aria-label="Sửa" title="Sửa">{loadingEdit !== l._id && <PencilLine className="size-4" />}</Button>
                <Button variant="ghost" size="icon-sm" className="hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10" onClick={() => remove(l)} aria-label="Xóa" title="Xóa"><Trash2 className="size-4" /></Button>
              </div>
            </div>
          ))}
        </Card>
      )}
      <LessonModal
        open={modal.open}
        lesson={modal.lesson}
        courseId={course._id}
        onClose={() => setModal({ open: false, lesson: null })}
        onSaved={(res) => {
          setModal({ open: false, lesson: null });
          reload();
          run(async () => res);
        }}
      />
    </div>
  );
}

function AssignmentsTab({ course, assignments, reload }) {
  const confirm = useConfirm();
  const [run] = useAction();
  const [modal, setModal] = useState({ open: false, assignment: null });

  const remove = async (a) => {
    const ok = await confirm({ title: 'Xóa bài tập?', message: `“${a.title}” và toàn bộ ${a.submittedCount} bài nộp sẽ bị xóa vĩnh viễn.`, confirmText: 'Xóa bài tập', icon: Trash2 });
    if (ok && (await run(() => assignmentApi.remove(a._id)))) reload();
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">{assignments.length} bài tập · {assignments.reduce((s, a) => s + a.submittedCount - a.gradedCount, 0)} bài nộp chờ chấm</p>
        <Button icon={Plus} onClick={() => setModal({ open: true, assignment: null })}>Tạo bài tập</Button>
      </div>
      {!assignments.length ? (
        <EmptyState icon={ClipboardList} title="Chưa có bài tập" description="Tạo bài tập để sinh viên nộp bài và nhận điểm." action={<Button icon={Plus} onClick={() => setModal({ open: true, assignment: null })}>Tạo bài tập đầu tiên</Button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {assignments.map((a) => {
            const t = timeLeft(a.dueDate);
            const pending = a.submittedCount - a.gradedCount;
            const pct = a.studentCount ? Math.round((a.submittedCount / a.studentCount) * 100) : 0;
            return (
              <Card key={a._id} className="flex flex-col p-5 transition-all hover:shadow-lg">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold leading-snug text-slate-900 dark:text-white">{a.title}</p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <CalendarClock className="size-3.5" /> Hạn {formatDateTime(a.dueDate)}
                    </p>
                  </div>
                  <Badge tone={t.overdue ? 'slate' : t.urgent ? 'amber' : 'green'}>{t.overdue ? 'Đã hết hạn' : t.text}</Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge tone="brand">{a.maxScore} điểm</Badge>
                  <Badge>{SUBMISSION_TYPE_LABELS[a.submissionType]}</Badge>
                  {!a.allowLate && <Badge tone="red">Không nhận trễ</Badge>}
                  {a.attachment && <Badge tone="violet">Có tệp đề bài</Badge>}
                </div>
                <div className="mt-4 space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-500">
                    <span>Đã nộp {a.submittedCount}/{a.studentCount}</span>
                    <span>Đã chấm {a.gradedCount}</span>
                  </div>
                  <ProgressBar value={pct} size="sm" />
                </div>
                <div className="mt-5 flex items-center gap-1.5 border-t border-slate-100 pt-4 dark:border-white/5">
                  <Button to={`/teacher/assignments/${a._id}`} size="sm" icon={ClipboardCheck} className="flex-1">
                    Chấm bài{pending > 0 ? ` (${pending})` : ''}
                  </Button>
                  <Button variant="outline" size="icon-sm" onClick={() => setModal({ open: true, assignment: a })} aria-label="Sửa" title="Sửa"><PencilLine className="size-4" /></Button>
                  <Button variant="outline" size="icon-sm" className="hover:text-rose-600" onClick={() => remove(a)} aria-label="Xóa" title="Xóa"><Trash2 className="size-4" /></Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      <AssignmentModal
        open={modal.open}
        assignment={modal.assignment}
        courseId={course._id}
        onClose={() => setModal({ open: false, assignment: null })}
        onSaved={(res) => {
          setModal({ open: false, assignment: null });
          reload();
          run(async () => res);
        }}
      />
    </div>
  );
}

function StudentsTab({ course, onChanged }) {
  const confirm = useConfirm();
  const [run] = useAction();
  const [q, setQ] = useState('');
  const { data, loading, reload } = useAsync(() => courseApi.students(course._id).then((r) => r.data), [course._id]);

  const rows = useMemo(() => {
    const k = q.trim().toLowerCase();
    return (data?.students || []).filter((s) => !k || s.student.name.toLowerCase().includes(k) || s.student.email.includes(k));
  }, [data, q]);

  const remove = async (s) => {
    const ok = await confirm({ title: 'Xóa sinh viên khỏi lớp?', message: `${s.student.name} sẽ bị xóa khỏi lớp cùng toàn bộ tiến độ và bài nộp.`, confirmText: 'Xóa khỏi lớp', icon: UserMinus });
    if (ok && (await run(() => courseApi.removeStudent(course._id, s.student._id)))) {
      reload({ silent: true });
      onChanged();
    }
  };

  // Xuất danh sách lớp ra CSV (mở được bằng Excel, giữ dấu tiếng Việt)
  const exportCsv = () => {
    const header = ['STT', 'Họ tên', 'Email', 'Ngày ghi danh', 'Tiến độ (%)', 'Bài đã nộp', 'Bài đã chấm', 'Điểm TB (thang 10)'];
    const lines = (data?.students || []).map((s, i) => [i + 1, s.student.name, s.student.email, formatDate(s.enrolledAt), s.progress, s.submitted, s.graded, s.average ?? '']);
    const csv = [header, ...lines].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `DanhSachLop_${course.code || course._id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="space-y-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="w-full max-w-xs">
          <Input icon={Search} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên hoặc email..." />
        </div>
        <Button variant="outline" icon={FileSpreadsheet} onClick={exportCsv} disabled={!data?.students.length}>Xuất danh sách (CSV)</Button>
      </div>
      {!data?.students.length ? (
        <EmptyState icon={UsersRound} title="Chưa có sinh viên ghi danh" description={course.status === 'open' ? 'Sinh viên sẽ xuất hiện khi ghi danh khóa học.' : 'Hãy chuyển khóa học sang trạng thái Đang mở để sinh viên ghi danh.'} />
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-white/5 dark:bg-white/[0.02]">
                <th className="px-5 py-3">Sinh viên</th>
                <th className="px-5 py-3">Ghi danh</th>
                <th className="w-48 px-5 py-3">Tiến độ</th>
                <th className="px-5 py-3 text-center">Bài nộp</th>
                <th className="px-5 py-3 text-center">Điểm TB</th>
                <th className="px-5 py-3">Hoạt động</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {rows.map((s) => (
                <tr key={s._id} className="transition-colors hover:bg-slate-50/60 dark:hover:bg-white/[0.02]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={s.student.name} size="sm" />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {s.student.name} {s.student.isLocked && <Badge tone="red" className="ml-1">Bị khóa</Badge>}
                        </p>
                        <p className="text-xs text-slate-500">{s.student.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-500">{formatDate(s.enrolledAt)}</td>
                  <td className="px-5 py-3"><ProgressBar value={s.progress} size="sm" showLabel /></td>
                  <td className="px-5 py-3 text-center font-semibold">{s.submitted}/{data.assignmentCount}</td>
                  <td className="px-5 py-3 text-center">
                    {s.average === null ? <span className="text-slate-300">—</span> : <span className={cn('font-extrabold', s.average >= 8 ? 'text-emerald-600' : s.average >= 5 ? 'text-slate-900 dark:text-white' : 'text-rose-600')}>{formatScore(s.average)}</span>}
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-500">{s.lastAccessedAt ? timeAgo(s.lastAccessedAt) : 'Chưa vào học'}</td>
                  <td className="px-5 py-3 text-right">
                    <Button variant="ghost" size="icon-sm" className="hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10" onClick={() => remove(s)} aria-label="Xóa khỏi lớp" title="Xóa khỏi lớp">
                      <UserMinus className="size-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

export default function ManageCoursePage() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const confirm = useConfirm();
  const [run] = useAction();
  const tab = params.get('tab') || 'lessons';

  const { data: course, loading, error, reload: reloadCourse } = useAsync(() => courseApi.get(id).then((r) => r.data), [id]);
  const { data: lessons, setData: setLessons, reload: reloadLessons } = useAsync(() => courseApi.lessons(id).then((r) => r.data), [id]);
  const { data: assignments, reload: reloadAssignments } = useAsync(() => courseApi.assignments(id).then((r) => r.data), [id]);
  useTitle(course ? `Quản lý: ${course.title}` : 'Quản lý khóa học');

  if (loading) return <PageLoader />;
  if (error || !course) return <EmptyState icon={CircleAlert} title="Không mở được khóa học" description={getErrorMessage(error)} action={<Button to="/teacher">Về bảng điều khiển</Button>} />;
  if (!course.canManage) return <EmptyState icon={CircleAlert} title="Bạn không phụ trách khóa học này" action={<Button to="/teacher">Về bảng điều khiển</Button>} />;

  const refresh = () => {
    reloadCourse({ silent: true });
    dispatch(fetchTeaching());
  };

  const removeCourse = async () => {
    const ok = await confirm({
      title: 'Xóa khóa học?',
      message: `Toàn bộ ${course.lessonCount} tài liệu, ${course.assignmentCount} bài tập, bài nộp và ${course.studentCount} lượt ghi danh của “${course.title}” sẽ bị xóa vĩnh viễn.`,
      confirmText: 'Xóa vĩnh viễn',
      icon: Trash2,
    });
    if (ok && (await run(() => courseApi.remove(course._id)))) {
      dispatch(fetchTeaching());
      navigate('/teacher');
    }
  };

  return (
    <div>
      <div className="card mb-6 overflow-hidden">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <CourseCover course={course} size="sm" className="aspect-video w-full shrink-0 rounded-2xl sm:w-52" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={course.status} />
              <Badge tone="brand">{course.code}</Badge>
              <span className="text-xs text-slate-500">Cập nhật {timeAgo(course.updatedAt)}</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight">{course.title}</h1>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
              <span className="flex items-center gap-1.5"><UsersRound className="size-4" /> {course.studentCount}{course.maxStudents ? `/${course.maxStudents}` : ''} sinh viên</span>
              <span className="flex items-center gap-1.5"><Layers className="size-4" /> {course.lessonCount} tài liệu</span>
              <span className="flex items-center gap-1.5"><ClipboardList className="size-4" /> {course.assignmentCount} bài tập</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 sm:flex-col lg:flex-row">
            <Button to={`/courses/${course._id}`} variant="outline" size="sm" icon={Eye}>Xem trang</Button>
            <Button to={`/teacher/courses/${course._id}/edit`} variant="soft" size="sm" icon={PencilLine}>Sửa thông tin</Button>
            <Button variant="danger-soft" size="sm" icon={Trash2} onClick={removeCourse}>Xóa</Button>
          </div>
        </div>
      </div>

      <Tabs
        className="mb-6 w-fit"
        value={tab}
        onChange={(k) => setParams({ tab: k }, { replace: true })}
        tabs={[
          { key: 'lessons', label: 'Tài liệu', icon: Layers, count: lessons?.length ?? course.lessonCount },
          { key: 'assignments', label: 'Bài tập', icon: ClipboardList, count: assignments?.length ?? course.assignmentCount },
          { key: 'students', label: 'Sinh viên', icon: UsersRound, count: course.studentCount },
        ]}
      />

      <div key={tab} className="animate-fade-up">
        {tab === 'lessons' && (lessons ? <LessonsTab course={course} lessons={lessons} setLessons={setLessons} reload={() => { reloadLessons({ silent: true }); refresh(); }} /> : <Skeleton className="h-64" />)}
        {tab === 'assignments' && (assignments ? <AssignmentsTab course={course} assignments={assignments} reload={() => { reloadAssignments({ silent: true }); refresh(); }} /> : <Skeleton className="h-64" />)}
        {tab === 'students' && <StudentsTab course={course} onChanged={refresh} />}
      </div>
      <p className="mt-8 text-center text-xs text-slate-400">
        Mẹo: sinh viên chỉ thấy khóa học khi ở trạng thái <b>Đang mở</b>. <Link to={`/teacher/courses/${course._id}/edit`} className="font-semibold text-brand-600">Đổi trạng thái</Link>
      </p>
    </div>
  );
}

// Chấm bài: danh sách sinh viên bên trái, bài nộp + ô chấm điểm bên phải
import {
  CalendarClock,
  ChevronRight,
  CircleCheck,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Hourglass,
  Inbox,
  MessageSquareText,
  Save,
  Send,
  Target,
  CircleAlert,
  UsersRound,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { assignmentApi, downloadFile, fetchBlob, submissionApi } from '../../api';
import { getErrorMessage } from '../../api/client';
import { Field, Input, Textarea } from '../../components/form';
import Markdown from '../../components/Markdown';
import { Avatar, Badge, Button, Card, EmptyState, PageLoader, ProgressRing, Tabs } from '../../components/ui';
import { useAction, useAsync, useTitle } from '../../hooks';
import { cn } from '../../utils/cn';
import { formatDateTime, formatScore, formatSize, timeAgo, timeLeft } from '../../utils/format';

const statusOf = (row) => (!row.submission ? 'missing' : row.submission.status === 'graded' ? 'graded' : 'pending');

function GradePanel({ row, assignment, onGraded }) {
  const sub = row.submission;
  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');
  const [run, saving] = useAction();

  useEffect(() => {
    setScore(sub?.score ?? '');
    setFeedback(sub?.feedback ?? '');
  }, [sub?._id, sub?.score, sub?.feedback]);

  if (!sub) {
    return (
      <Card className="p-10">
        <EmptyState icon={Hourglass} title={`${row.student.name} chưa nộp bài`} description="Bài nộp sẽ xuất hiện tại đây khi sinh viên nộp." className="border-0" />
      </Card>
    );
  }

  const preview = async () => {
    const blob = await fetchBlob(submissionApi.fileUrl(sub._id), { inline: true });
    window.open(URL.createObjectURL(blob), '_blank');
  };

  const save = async (e) => {
    e.preventDefault();
    const res = await run(() => submissionApi.grade(sub._id, { score: Number(score), feedback }), { success: (r) => `Đã lưu điểm cho ${r.data.student.name}` });
    if (res) onGraded(res.data);
  };

  const quick = [0.5, 0.6, 0.7, 0.8, 0.9, 1].map((r) => Math.round(r * assignment.maxScore * 4) / 4);

  return (
    <Card className="overflow-hidden animate-fade-in">
      <div className="flex items-center gap-4 border-b border-slate-100 p-5 dark:border-white/5">
        <Avatar name={row.student.name} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold text-slate-900 dark:text-white">{row.student.name}</p>
          <p className="text-sm text-slate-500">{row.student.email}</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          {sub.status === 'graded' ? <Badge tone="green" icon={CircleCheck}>Đã chấm</Badge> : <Badge tone="sky" icon={Send}>Chờ chấm</Badge>}
          {sub.isLate && <Badge tone="amber">Nộp trễ</Badge>}
        </div>
      </div>

      <div className="space-y-5 p-5">
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-500">
          <span className="flex items-center gap-1.5"><Clock className="size-4" /> Nộp lúc <b className="text-slate-700 dark:text-slate-200">{formatDateTime(sub.submittedAt)}</b></span>
          <span>Lần nộp thứ {sub.attempt}</span>
        </div>
        {sub.textAnswer && (
          <div>
            <p className="mb-2 text-sm font-bold text-slate-700 dark:text-slate-200">Bài làm (văn bản)</p>
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-2xl bg-slate-50 p-4 font-mono text-[13px] leading-relaxed text-slate-700 dark:bg-white/5 dark:text-slate-200">{sub.textAnswer}</pre>
          </div>
        )}
        {sub.file && (
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3 dark:border-white/10">
            <div className="grid size-11 place-items-center rounded-xl bg-rose-50 text-rose-500 dark:bg-rose-500/10"><FileText className="size-5" /></div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">{sub.file.originalName}</p>
              <p className="text-xs text-slate-500">{formatSize(sub.file.size)}</p>
            </div>
            {sub.file.originalName?.toLowerCase().endsWith('.pdf') && <Button size="sm" variant="ghost" icon={ExternalLink} onClick={preview}>Xem</Button>}
            <Button size="sm" variant="outline" icon={Download} onClick={() => downloadFile(submissionApi.fileUrl(sub._id), sub.file.originalName)}>Tải về</Button>
          </div>
        )}

        <form onSubmit={save} className="space-y-4 rounded-2xl bg-linear-to-br from-brand-50 to-violet-50 p-5 ring-1 ring-brand-100 dark:from-brand-500/10 dark:to-violet-500/5 dark:ring-white/10">
          <p className="flex items-center gap-2 font-bold text-slate-900 dark:text-white"><Target className="size-5 text-brand-600" /> Chấm điểm</p>
          <div className="flex flex-wrap items-end gap-3">
            <Field label={`Điểm (0 – ${assignment.maxScore})`} className="w-36">
              <Input type="number" step="0.25" min={0} max={assignment.maxScore} value={score} onChange={(e) => setScore(e.target.value)} required className="text-lg font-bold" />
            </Field>
            <div className="flex flex-wrap gap-1.5 pb-1">
              {quick.map((q) => (
                <button key={q} type="button" onClick={() => setScore(q)} className={cn('h-9 min-w-11 rounded-xl px-2.5 text-sm font-bold transition-all', Number(score) === q ? 'bg-brand-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-brand-100 dark:bg-white/10 dark:text-slate-200')}>
                  {formatScore(q)}
                </button>
              ))}
            </div>
          </div>
          <Field label="Nhận xét cho sinh viên">
            <Textarea rows={3} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Điểm mạnh, điểm cần cải thiện..." maxLength={2000} className="bg-white" />
          </Field>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-slate-500">{sub.gradedAt ? `Chấm lần cuối ${timeAgo(sub.gradedAt)}` : 'Sinh viên sẽ thấy điểm và nhận xét ngay sau khi lưu.'}</p>
            <Button type="submit" loading={saving} icon={Save} disabled={score === '' || score === null}>
              {sub.status === 'graded' ? 'Cập nhật điểm' : 'Lưu điểm'}
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}

export default function GradingPage() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const { data, loading, error, setData } = useAsync(() => assignmentApi.submissions(id).then((r) => r.data), [id]);
  useTitle(data ? `Chấm bài: ${data.assignment.title}` : 'Chấm bài');
  const [filter, setFilter] = useState('all');
  const [showBrief, setShowBrief] = useState(false);

  const rows = useMemo(() => data?.rows || [], [data]);
  const counts = useMemo(() => ({
    all: rows.length,
    pending: rows.filter((r) => statusOf(r) === 'pending').length,
    graded: rows.filter((r) => statusOf(r) === 'graded').length,
    missing: rows.filter((r) => statusOf(r) === 'missing').length,
  }), [rows]);
  const visible = rows.filter((r) => filter === 'all' || statusOf(r) === filter);

  const selectedId = params.get('submission') ? rows.find((r) => r.submission?._id === params.get('submission'))?.student._id : params.get('student');
  const selected = rows.find((r) => r.student._id === selectedId) || rows.find((r) => statusOf(r) === 'pending') || rows[0];

  if (loading) return <PageLoader />;
  if (error || !data) return <EmptyState icon={CircleAlert} title="Không mở được trang chấm bài" description={getErrorMessage(error)} action={<Button to="/teacher">Về bảng điều khiển</Button>} />;

  const { assignment, stats } = data;
  const t = timeLeft(assignment.dueDate);

  const onGraded = (updated) => {
    setData((d) => {
      const nextRows = d.rows.map((r) => (r.submission?._id === updated._id ? { ...r, submission: { ...r.submission, ...updated, student: r.submission.student } } : r));
      return { ...d, rows: nextRows, stats: { ...d.stats, graded: nextRows.filter((r) => r.submission?.status === 'graded').length } };
    });
    // Tự chuyển sang bài nộp tiếp theo đang chờ chấm
    const next = rows.find((r) => statusOf(r) === 'pending' && r.submission._id !== updated._id);
    if (next) setParams({ student: next.student._id }, { replace: true });
  };

  return (
    <div>
      <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
        <Link to="/teacher" className="hover:text-brand-600">Bảng điều khiển</Link>
        <ChevronRight className="size-4" />
        <Link to={`/teacher/courses/${assignment.course._id}?tab=assignments`} className="hover:text-brand-600">{assignment.course.title}</Link>
        <ChevronRight className="size-4" />
        <span className="font-medium text-slate-700 dark:text-slate-200">Chấm bài</span>
      </nav>

      <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="animate-fade-up">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{assignment.title}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone="brand" icon={CalendarClock}>Hạn {formatDateTime(assignment.dueDate)}</Badge>
            <Badge tone={t.overdue ? 'slate' : 'green'}>{t.overdue ? 'Đã hết hạn' : t.text}</Badge>
            <Badge tone="violet">Thang điểm {assignment.maxScore}</Badge>
            <button type="button" onClick={() => setShowBrief((s) => !s)} className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400">
              {showBrief ? 'Ẩn đề bài' : 'Xem đề bài'}
            </button>
          </div>
        </div>
        <div className="flex gap-3">
          {[
            { label: 'Đã nộp', value: `${stats.submitted}/${stats.students}`, pct: stats.students ? (stats.submitted / stats.students) * 100 : 0, icon: Inbox },
            { label: 'Đã chấm', value: `${counts.graded}/${stats.submitted}`, pct: stats.submitted ? (counts.graded / stats.submitted) * 100 : 0, icon: CircleCheck },
          ].map((s) => (
            <Card key={s.label} className="flex items-center gap-3 px-4 py-3">
              <ProgressRing value={s.pct} size={46} stroke={5}><s.icon className="size-4 text-brand-600" /></ProgressRing>
              <div>
                <p className="text-xs font-medium text-slate-500">{s.label}</p>
                <p className="text-lg font-extrabold text-slate-900 dark:text-white">{s.value}</p>
              </div>
            </Card>
          ))}
          <Card className="hidden items-center gap-3 px-4 py-3 sm:flex">
            <div className="grid size-[46px] place-items-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-500/15"><Clock className="size-5" /></div>
            <div>
              <p className="text-xs font-medium text-slate-500">Nộp trễ</p>
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">{stats.late}</p>
            </div>
          </Card>
        </div>
      </div>

      {showBrief && (
        <Card className="mb-6 p-6 animate-fade-up">
          <Markdown size="sm">{assignment.description}</Markdown>
        </Card>
      )}

      {!rows.length ? (
        <EmptyState icon={UsersRound} title="Lớp chưa có sinh viên" description="Khi sinh viên ghi danh, danh sách sẽ hiển thị tại đây." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <Card className="h-fit overflow-hidden lg:sticky lg:top-24">
            <div className="border-b border-slate-100 p-3 dark:border-white/5">
              <Tabs
                value={filter}
                onChange={setFilter}
                tabs={[
                  { key: 'all', label: 'Tất cả', count: counts.all },
                  { key: 'pending', label: 'Chờ chấm', count: counts.pending },
                  { key: 'graded', label: 'Đã chấm', count: counts.graded },
                  { key: 'missing', label: 'Chưa nộp', count: counts.missing },
                ]}
                className="grid grid-cols-2 [&_button]:justify-center [&_button]:px-2"
              />
            </div>
            <ul className="max-h-[65vh] divide-y divide-slate-100 overflow-y-auto dark:divide-white/5">
              {visible.map((r) => {
                const st = statusOf(r);
                const active = selected?.student._id === r.student._id;
                return (
                  <li key={r.student._id}>
                    <button
                      type="button"
                      onClick={() => setParams({ student: r.student._id }, { replace: true })}
                      className={cn('flex w-full items-center gap-3 px-4 py-3 text-left transition-colors', active ? 'bg-brand-50 dark:bg-brand-500/10' : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]')}
                    >
                      <Avatar name={r.student.name} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className={cn('truncate text-sm font-semibold', active ? 'text-brand-800 dark:text-brand-200' : 'text-slate-800 dark:text-slate-200')}>{r.student.name}</p>
                        <p className="truncate text-xs text-slate-500">{r.submission ? `Nộp ${timeAgo(r.submission.submittedAt)}` : 'Chưa nộp bài'}</p>
                      </div>
                      {st === 'graded' ? (
                        <span className="rounded-lg bg-emerald-50 px-2 py-1 text-sm font-extrabold text-emerald-600 dark:bg-emerald-500/10">{formatScore(r.submission.score)}</span>
                      ) : st === 'pending' ? (
                        <span className="flex items-center gap-1">
                          {r.submission.isLate && <span className="size-2 rounded-full bg-amber-500" title="Nộp trễ" />}
                          <Badge tone="sky">Chờ chấm</Badge>
                        </span>
                      ) : (
                        <Badge>Chưa nộp</Badge>
                      )}
                    </button>
                  </li>
                );
              })}
              {!visible.length && <li className="p-8 text-center text-sm text-slate-500">Không có sinh viên nào.</li>}
            </ul>
          </Card>

          {selected && <GradePanel key={selected.student._id} row={selected} assignment={assignment} onGraded={onGraded} />}
        </div>
      )}
      <p className="mt-6 flex items-center gap-2 text-xs text-slate-400"><MessageSquareText className="size-4" /> Sau khi lưu điểm, hệ thống tự chuyển sang bài nộp tiếp theo đang chờ chấm.</p>
    </div>
  );
}

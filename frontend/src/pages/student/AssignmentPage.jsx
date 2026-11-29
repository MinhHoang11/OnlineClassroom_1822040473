// Sinh viên xem đề bài, nộp bài (tệp hoặc văn bản) và xem điểm, nhận xét
import {
  CalendarClock,
  ChevronRight,
  CircleCheck,
  Clock,
  Download,
  FileText,
  Hourglass,
  MessageSquareQuote,
  Paperclip,
  PencilLine,
  Send,
  Target,
  TriangleAlert,
  Upload,
  CircleAlert,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { assignmentApi, downloadFile, submissionApi } from '../../api';
import { getErrorMessage } from '../../api/client';
import { Field, FileDropzone, Textarea } from '../../components/form';
import Markdown from '../../components/Markdown';
import { Badge, Button, Card, EmptyState, PageLoader, ProgressRing } from '../../components/ui';
import { useAction, useAsync, useTitle } from '../../hooks';
import { cn } from '../../utils/cn';
import { SUBMISSION_TYPE_LABELS } from '../../utils/constants';
import { formatDateTime, formatScore, formatSize, gradeLabel, timeLeft } from '../../utils/format';

function FileCard({ file, onDownload, tone = 'slate' }) {
  return (
    <div className={cn('flex items-center gap-3 rounded-2xl border p-3', tone === 'brand' ? 'border-brand-200 bg-brand-50/50 dark:border-brand-500/30 dark:bg-brand-500/10' : 'border-slate-200 dark:border-white/10')}>
      <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-rose-500 shadow-sm dark:bg-slate-800">
        <FileText className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{file.originalName}</p>
        <p className="text-xs text-slate-500">{formatSize(file.size)}</p>
      </div>
      <Button size="sm" variant="outline" icon={Download} onClick={onDownload}>
        Tải về
      </Button>
    </div>
  );
}

export default function AssignmentPage() {
  const { id } = useParams();
  const { data: a, loading, error, reload } = useAsync(() => assignmentApi.get(id).then((r) => r.data), [id]);
  useTitle(a?.title || 'Bài tập');
  const [text, setText] = useState(null);
  const [file, setFile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [run, submitting] = useAction();

  if (loading) return <PageLoader />;
  if (error || !a) return <EmptyState icon={CircleAlert} title="Không xem được bài tập" description={getErrorMessage(error)} action={<Button to="/student">Về bảng điều khiển</Button>} />;

  const sub = a.mySubmission;
  const t = timeLeft(a.dueDate);
  const closed = t.overdue && !a.allowLate;
  const graded = sub?.status === 'graded';
  const showForm = !graded && !closed && (!sub || editing);
  const textValue = text ?? sub?.textAnswer ?? '';
  const needFile = a.submissionType === 'file';
  const needText = a.submissionType === 'text';
  const score10 = graded ? (sub.score / a.maxScore) * 10 : null;
  const grade = gradeLabel(score10);

  const submit = async (e) => {
    e.preventDefault();
    const res = await run(() => assignmentApi.submit(a._id, { textAnswer: textValue, file: file || undefined }));
    if (res) {
      setFile(null);
      setText(null);
      setEditing(false);
      reload({ silent: true });
    }
  };

  return (
    <div>
      <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
        <Link to="/student" className="hover:text-brand-600">Bảng điều khiển</Link>
        <ChevronRight className="size-4" />
        <Link to={`/student/courses/${a.course._id}/learn`} className="hover:text-brand-600">{a.course.title}</Link>
        <ChevronRight className="size-4" />
        <span className="font-medium text-slate-700 dark:text-slate-200">Bài tập</span>
      </nav>

      <div className="mb-8 animate-fade-up">
        <div className="flex flex-wrap gap-2">
          <Badge tone="brand">{a.course.code}</Badge>
          {graded ? <Badge tone="green" icon={CircleCheck}>Đã chấm điểm</Badge> : sub ? <Badge tone="sky" icon={Send}>Đã nộp, chờ chấm</Badge> : <Badge tone={t.overdue ? 'red' : 'amber'} icon={Hourglass}>Chưa nộp</Badge>}
          {sub?.isLate && <Badge tone="amber">Nộp trễ</Badge>}
        </div>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">{a.title}</h1>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { icon: CalendarClock, label: 'Hạn nộp', value: formatDateTime(a.dueDate) },
            sub
              ? { icon: Clock, label: 'Trạng thái nộp', value: sub.isLate ? 'Nộp trễ hạn' : 'Nộp đúng hạn', cls: sub.isLate ? 'text-amber-600' : 'text-emerald-600' }
              : { icon: Clock, label: 'Thời gian còn lại', value: t.text, cls: t.overdue ? 'text-rose-600' : t.urgent ? 'text-amber-600' : '' },
            { icon: Target, label: 'Điểm tối đa', value: `${a.maxScore} điểm` },
            { icon: Upload, label: 'Hình thức', value: `${SUBMISSION_TYPE_LABELS[a.submissionType]}${a.allowLate ? '' : ' · không nhận trễ'}` },
          ].map((f) => (
            <div key={f.label} className="card flex items-center gap-3 p-4">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300">
                <f.icon className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">{f.label}</p>
                <p className={cn('truncate text-sm font-bold text-slate-900 dark:text-white', f.cls)}>{f.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <Card className="h-fit p-6 sm:p-8">
          <h2 className="mb-4 text-lg font-bold">Yêu cầu bài tập</h2>
          <Markdown>{a.description}</Markdown>
          {a.attachment && (
            <div className="mt-6">
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200"><Paperclip className="size-4" /> Tệp đề bài</p>
              <FileCard file={a.attachment} tone="brand" onDownload={() => downloadFile(assignmentApi.attachmentUrl(a._id), a.attachment.originalName)} />
            </div>
          )}
        </Card>

        <div className="space-y-6">
          {graded && (
            <Card className="overflow-hidden">
              <div className="relative bg-linear-to-br from-emerald-500 via-teal-500 to-cyan-600 p-6 text-white">
                <div className="absolute inset-0 bg-dots opacity-20" />
                <div className="relative flex items-center gap-5">
                  <ProgressRing value={(sub.score / a.maxScore) * 100} size={96} stroke={9} className="[&_circle:first-of-type]:stroke-white/20 [&_stop]:[stop-color:white]">
                    <div>
                      <p className="text-2xl font-black text-white">{formatScore(sub.score)}</p>
                      <p className="text-[11px] text-white/80">/ {a.maxScore} điểm</p>
                    </div>
                  </ProgressRing>
                  <div>
                    <p className="text-sm font-semibold text-white/80">Điểm của bạn</p>
                    <p className="text-3xl font-extrabold text-white">{grade?.label}</p>
                    <p className="mt-1 text-xs text-white/80">Chấm lúc {formatDateTime(sub.gradedAt)}</p>
                  </div>
                </div>
              </div>
              {sub.feedback && (
                <div className="p-6">
                  <p className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200"><MessageSquareQuote className="size-4 text-brand-600" /> Nhận xét của giảng viên</p>
                  <blockquote className="rounded-2xl border-l-4 border-brand-500 bg-brand-50/60 p-4 text-sm leading-relaxed text-slate-700 dark:bg-brand-500/10 dark:text-slate-200">{sub.feedback}</blockquote>
                </div>
              )}
            </Card>
          )}

          {sub && !showForm && (
            <Card className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-bold">Bài đã nộp</h3>
                <span className="text-xs text-slate-500">Lần nộp thứ {sub.attempt}</span>
              </div>
              <p className="mb-4 text-sm text-slate-500">Nộp lúc <b className="text-slate-700 dark:text-slate-200">{formatDateTime(sub.submittedAt)}</b></p>
              {sub.textAnswer && <pre className="mb-4 max-h-64 overflow-auto whitespace-pre-wrap rounded-2xl bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-700 dark:bg-white/5 dark:text-slate-200">{sub.textAnswer}</pre>}
              {sub.file && <FileCard file={sub.file} onDownload={() => downloadFile(submissionApi.fileUrl(sub._id), sub.file.originalName)} />}
              {!graded && !closed && (
                <Button variant="soft" className="mt-5 w-full" icon={PencilLine} onClick={() => setEditing(true)}>
                  Chỉnh sửa và nộp lại
                </Button>
              )}
            </Card>
          )}

          {showForm && (
            <Card className="p-6">
              <h3 className="text-lg font-bold">{sub ? 'Nộp lại bài' : 'Nộp bài của bạn'}</h3>
              <p className="mt-1 text-sm text-slate-500">
                {needFile ? 'Bài tập yêu cầu nộp tệp.' : needText ? 'Bài tập yêu cầu nhập bài làm dạng văn bản.' : 'Bạn có thể tải tệp lên, nhập văn bản hoặc cả hai.'}
              </p>
              {t.overdue && (
                <div className="mt-4 flex gap-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                  <TriangleAlert className="size-5 shrink-0" /> Đã quá hạn, bài nộp sẽ bị đánh dấu nộp trễ.
                </div>
              )}
              <form onSubmit={submit} className="mt-5 space-y-5">
                {!needFile && (
                  <Field label="Bài làm (văn bản)" hint="Có thể dán code, link GitHub hoặc câu trả lời.">
                    <Textarea rows={7} value={textValue} onChange={(e) => setText(e.target.value)} placeholder="Nhập bài làm của bạn..." />
                  </Field>
                )}
                {!needText && (
                  <Field label="Tệp bài làm" hint="PDF, Word, PowerPoint, Excel, ZIP/RAR, ảnh · tối đa 20 MB">
                    <FileDropzone file={file} onChange={setFile} existing={!file ? sub?.file : null} compact accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md,.zip,.rar,.7z,.png,.jpg,.jpeg" />
                  </Field>
                )}
                <div className="flex gap-2">
                  {editing && (
                    <Button variant="outline" onClick={() => { setEditing(false); setFile(null); setText(null); }}>
                      Hủy
                    </Button>
                  )}
                  <Button type="submit" size="lg" className="flex-1" loading={submitting} icon={Send} disabled={(needFile && !file && !sub?.file) || (needText && !textValue.trim()) || (!textValue.trim() && !file && !sub?.file)}>
                    {sub ? 'Nộp lại' : 'Nộp bài'}
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {!sub && closed && (
            <Card className="p-6 text-center">
              <Hourglass className="mx-auto size-10 text-rose-500" />
              <p className="mt-3 font-bold">Đã hết hạn nộp bài</p>
              <p className="mt-1 text-sm text-slate-500">Bài tập này không nhận bài nộp trễ.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

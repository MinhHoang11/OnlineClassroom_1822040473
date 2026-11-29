// Bảng điểm của sinh viên theo từng khóa học
import { ChartColumn, CircleCheck, ClipboardList, Hourglass, Inbox, Star } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { submissionApi } from '../../api';
import { Badge, Button, Card, EmptyState, PageHeader, PageLoader, ProgressBar, StatCard } from '../../components/ui';
import { useAsync, useTitle } from '../../hooks';
import { cn } from '../../utils/cn';
import { formatDate, formatScore, gradeLabel } from '../../utils/format';

function StatusChip({ item }) {
  const s = item.submission;
  if (s?.status === 'graded') return <Badge tone="green" icon={CircleCheck}>Đã chấm</Badge>;
  if (s) return <Badge tone="sky">Chờ chấm{s.isLate ? ' · trễ' : ''}</Badge>;
  if (item.isOverdue) return <Badge tone="red">Quá hạn, chưa nộp</Badge>;
  return <Badge tone="amber">Chưa nộp</Badge>;
}

export default function GradesPage() {
  useTitle('Điểm số của tôi');
  const { data: groups, loading } = useAsync(() => submissionApi.mine().then((r) => r.data), []);

  const summary = useMemo(() => {
    const items = (groups || []).flatMap((g) => g.items);
    const graded = items.filter((i) => i.submission?.status === 'graded');
    return {
      avg: graded.length ? graded.reduce((s, i) => s + (i.submission.score / i.assignment.maxScore) * 10, 0) / graded.length : null,
      graded: graded.length,
      pending: items.filter((i) => i.submission && i.submission.status !== 'graded').length,
      missing: items.filter((i) => !i.submission).length,
    };
  }, [groups]);

  if (loading) return <PageLoader />;
  const avgLabel = gradeLabel(summary.avg);

  return (
    <div>
      <PageHeader title="Điểm số của tôi" description="Theo dõi điểm và trạng thái bài tập trong tất cả khóa học đã ghi danh." />
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Star} tone="pink" label="Điểm trung bình (thang 10)" value={summary.avg === null ? '—' : formatScore(Math.round(summary.avg * 100) / 100)} hint={avgLabel ? `Xếp loại: ${avgLabel.label}` : 'Chưa có bài được chấm'} />
        <StatCard icon={CircleCheck} tone="green" label="Bài đã chấm" value={summary.graded} />
        <StatCard icon={Hourglass} tone="sky" label="Bài chờ chấm" value={summary.pending} />
        <StatCard icon={ClipboardList} tone="amber" label="Bài chưa nộp" value={summary.missing} />
      </div>

      {!groups?.length ? (
        <EmptyState icon={Inbox} title="Chưa có dữ liệu điểm" description="Hãy ghi danh khóa học và nộp bài tập để xem điểm tại đây." action={<Button to="/courses">Khám phá khóa học</Button>} />
      ) : (
        <div className="space-y-6">
          {groups.map((g) => {
            const label = gradeLabel(g.average);
            return (
              <Card key={g.course._id} className="overflow-hidden">
                <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center dark:border-white/5">
                  <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-brand-500 to-violet-600 text-xs font-black text-white shadow-lg shadow-brand-500/30">
                    {g.course.code?.slice(0, 6)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link to={`/student/courses/${g.course._id}/learn`} className="font-bold text-slate-900 hover:text-brand-600 dark:text-white">{g.course.title}</Link>
                    <div className="mt-1.5 flex items-center gap-3">
                      <ProgressBar value={g.progress} size="sm" className="max-w-48 flex-1" />
                      <span className="text-xs text-slate-500">{g.progress}% bài học</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-slate-500">Điểm trung bình</p>
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{g.average === null ? '—' : formatScore(g.average)}</p>
                    {label && <Badge tone={label.tone}>{label.label}</Badge>}
                  </div>
                </div>
                {g.items.length === 0 ? (
                  <p className="p-6 text-sm text-slate-500">Khóa học chưa có bài tập.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-sm">
                      <thead>
                        <tr className="bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-white/[0.02]">
                          <th className="px-5 py-3">Bài tập</th>
                          <th className="px-5 py-3">Hạn nộp</th>
                          <th className="px-5 py-3">Trạng thái</th>
                          <th className="px-5 py-3 text-right">Điểm</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                        {g.items.map((it) => (
                          <tr key={it.assignment._id} className="transition-colors hover:bg-slate-50/60 dark:hover:bg-white/[0.02]">
                            <td className="px-5 py-3.5">
                              <Link to={`/student/assignments/${it.assignment._id}`} className="font-semibold text-slate-800 hover:text-brand-600 dark:text-slate-200">{it.assignment.title}</Link>
                            </td>
                            <td className="px-5 py-3.5 text-slate-500">{formatDate(it.assignment.dueDate)}</td>
                            <td className="px-5 py-3.5"><StatusChip item={it} /></td>
                            <td className="px-5 py-3.5 text-right">
                              {it.submission?.status === 'graded' ? (
                                <span className={cn('text-base font-extrabold', it.submission.score / it.assignment.maxScore >= 0.8 ? 'text-emerald-600' : it.submission.score / it.assignment.maxScore >= 0.5 ? 'text-slate-900 dark:text-white' : 'text-rose-600')}>
                                  {formatScore(it.submission.score)}
                                  <span className="text-xs font-semibold text-slate-400">/{it.assignment.maxScore}</span>
                                </span>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
      <p className="mt-6 flex items-center gap-2 text-xs text-slate-400"><ChartColumn className="size-4" /> Điểm trung bình được quy đổi về thang 10 trên các bài đã chấm.</p>
    </div>
  );
}

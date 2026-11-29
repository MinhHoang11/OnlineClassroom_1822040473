// Giấy chứng nhận hoàn thành khóa học (in hoặc lưu PDF bằng trình duyệt)
import { ArrowLeft, Award, Lock, Printer } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { courseApi } from '../../api';
import { getErrorMessage } from '../../api/client';
import { Logo, ThemeToggle } from '../../components/layout/common';
import { Button, EmptyState, PageLoader } from '../../components/ui';
import { useAsync, useTitle } from '../../hooks';
import { formatLongDate } from '../../utils/format';

function Corner({ className }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path d="M4 60 V10 a6 6 0 0 1 6-6 H60" fill="none" stroke="url(#cg)" strokeWidth="3" />
      <path d="M14 46 V18 a4 4 0 0 1 4-4 H46" fill="none" stroke="url(#cg)" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="4" fill="url(#cg)" />
    </svg>
  );
}

export default function CertificatePage() {
  const { courseId } = useParams();
  const user = useSelector((s) => s.auth.user);
  const { data: course, loading, error } = useAsync(() => courseApi.get(courseId).then((r) => r.data), [courseId]);
  useTitle('Giấy chứng nhận');

  if (loading) return <PageLoader />;
  const enrollment = course?.enrollment;
  if (error || !course || !enrollment || enrollment.progress < 100) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24">
        <EmptyState
          icon={Lock}
          title="Chưa thể cấp giấy chứng nhận"
          description={error ? getErrorMessage(error) : 'Hãy hoàn thành tất cả bài học của khóa học để nhận giấy chứng nhận.'}
          action={<Button to={course ? `/student/courses/${course._id}/learn` : '/student'}>Tiếp tục học</Button>}
        />
      </div>
    );
  }
  const code = `EDN-${String(enrollment._id).slice(-8).toUpperCase()}`;

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-100 via-white to-brand-50 px-4 py-8 dark:from-slate-950 dark:via-slate-950 dark:to-brand-950">
      <div className="no-print mx-auto mb-6 flex max-w-5xl items-center justify-between gap-3">
        <Button to="/student" variant="ghost" icon={ArrowLeft}>Bảng điều khiển</Button>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button icon={Printer} onClick={() => window.print()}>In / Lưu PDF</Button>
        </div>
      </div>

      <div className="print-area relative mx-auto aspect-[1.414] w-full max-w-5xl overflow-hidden rounded-xl bg-white text-slate-800 shadow-2xl shadow-brand-900/20 animate-scale-in">
        <svg width="0" height="0" className="absolute">
          <defs>
            <linearGradient id="cg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#4f46e5" />
              <stop offset="1" stopColor="#c026d3" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgb(99_102_241/0.10),transparent_45%),radial-gradient(circle_at_bottom_right,rgb(217_70_239/0.10),transparent_45%)]" />
        <div className="absolute inset-[2.2%] rounded-lg border-2 border-brand-200" />
        <div className="absolute inset-[3.4%] rounded border border-brand-100" />
        <Corner className="absolute left-[2.2%] top-[2.2%] size-[11%]" />
        <Corner className="absolute right-[2.2%] top-[2.2%] size-[11%] rotate-90" />
        <Corner className="absolute bottom-[2.2%] right-[2.2%] size-[11%] rotate-180" />
        <Corner className="absolute bottom-[2.2%] left-[2.2%] size-[11%] -rotate-90" />

        <div className="relative flex h-full flex-col items-center justify-between px-[9%] py-[6.5%] text-center">
          <div className="flex flex-col items-center">
            <div className="pointer-events-none origin-top scale-[.85] sm:scale-100"><Logo /></div>
            <p className="mt-[2.5%] text-[clamp(10px,1.4vw,14px)] font-bold uppercase tracking-[0.5em] text-brand-600">Giấy chứng nhận hoàn thành</p>
            <p className="text-[clamp(9px,1.1vw,12px)] font-semibold uppercase tracking-[0.3em] text-slate-400">Certificate of Completion</p>
          </div>

          <div className="flex flex-col items-center">
            <p className="text-[clamp(11px,1.5vw,16px)] text-slate-500">Chứng nhận học viên</p>
            <p className="bg-linear-to-r from-brand-600 via-violet-600 to-fuchsia-600 bg-clip-text px-4 pb-2 font-script text-[clamp(32px,6.5vw,72px)] leading-tight text-transparent">{user.name}</p>
            <div className="h-px w-2/3 bg-linear-to-r from-transparent via-brand-300 to-transparent" />
            <p className="mt-[2.5%] text-[clamp(11px,1.5vw,16px)] text-slate-500">đã hoàn thành toàn bộ chương trình học của khóa</p>
            <p className="mt-2 max-w-[85%] text-[clamp(16px,2.6vw,30px)] font-extrabold leading-tight text-slate-900">{course.title}</p>
            <p className="mt-2 text-[clamp(10px,1.3vw,14px)] text-slate-500">
              Mã khóa học {course.code} · {course.lessonCount} bài học
            </p>
          </div>

          <div className="grid w-full grid-cols-3 items-end">
            <div className="text-left">
              <p className="text-[clamp(9px,1.1vw,12px)] uppercase tracking-wider text-slate-400">Ngày cấp</p>
              <p className="text-[clamp(10px,1.3vw,14px)] font-semibold capitalize">{formatLongDate(enrollment.completedAt || new Date())}</p>
              <p className="mt-1 text-[clamp(8px,1vw,11px)] text-slate-400">Số hiệu: {code}</p>
            </div>
            <div className="flex justify-center">
              <div className="relative grid size-[clamp(56px,9vw,104px)] place-items-center rounded-full bg-linear-to-br from-amber-300 via-amber-500 to-orange-600 shadow-xl shadow-amber-500/40">
                <div className="absolute inset-[6%] rounded-full border-2 border-dashed border-white/60" />
                <Award className="size-1/2 text-white" />
              </div>
            </div>
            <div className="text-right">
              <p className="font-script text-[clamp(18px,2.8vw,32px)] leading-none text-slate-700">{course.teacher?.name}</p>
              <div className="ml-auto mt-1 h-px w-3/4 bg-slate-300" />
              <p className="mt-1 text-[clamp(9px,1.1vw,12px)] uppercase tracking-wider text-slate-400">Giảng viên phụ trách</p>
            </div>
          </div>
        </div>
      </div>
      <p className="no-print mx-auto mt-6 max-w-5xl text-center text-sm text-slate-500">
        Mẹo: chọn “Lưu dưới dạng PDF” và khổ ngang (Landscape) trong hộp thoại in để lưu giấy chứng nhận.
      </p>
    </div>
  );
}

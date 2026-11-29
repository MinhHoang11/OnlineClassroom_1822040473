// Thành phần liên quan tới khóa học: ảnh bìa tự sinh, thẻ khóa học, huy hiệu trạng thái
import { BookOpen, BrainCircuit, CirclePlay, Cloud, CodeXml, Database, FileText, Layers, Presentation, Smartphone, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../utils/cn';
import { LEVEL_LABELS, STATUS_LABELS } from '../utils/constants';
import { shade } from '../utils/format';
import { Avatar, Badge, ProgressBar } from './ui';

export const CATEGORY_ICONS = {
  'lap-trinh-web': CodeXml,
  'co-so-du-lieu': Database,
  'lap-trinh-di-dong': Smartphone,
  'khoa-hoc-du-lieu-ai': BrainCircuit,
  'devops-cloud': Cloud,
  'ky-nang-mem': Presentation,
};
export const categoryIcon = (slug) => CATEGORY_ICONS[slug] || BookOpen;

const COVER_SIZES = {
  xs: { icon: 'left-1/2 top-1/2 size-6 -translate-x-1/2 -translate-y-1/2', code: 'hidden' },
  sm: { icon: 'right-3 top-1/2 size-10 -translate-y-1/2', code: 'bottom-2 left-3 text-lg' },
  md: { icon: 'right-5 top-1/2 size-16 -translate-y-1/2', code: 'bottom-3 left-4 text-2xl' },
  lg: { icon: 'right-10 top-1/2 size-28 -translate-y-1/2', code: 'bottom-6 left-5 text-5xl' },
};

// Ảnh bìa: dùng ảnh giảng viên tải lên, nếu không có thì tự vẽ theo màu danh mục
export function CourseCover({ course, className, large = false, size = 'md' }) {
  const s = COVER_SIZES[large ? 'lg' : size] || COVER_SIZES.md;
  const color = course?.category?.color || '#4f46e5';
  const Icon = categoryIcon(course?.category?.slug);
  if (course?.thumbnail) {
    return (
      <div className={cn('relative overflow-hidden bg-slate-200 dark:bg-slate-800', className)}>
        <img src={course.thumbnail} alt={course.title} className="size-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
      </div>
    );
  }
  return (
    <div
      className={cn('relative overflow-hidden', className)}
      style={{ background: `linear-gradient(135deg, ${shade(color, 0.12)} 0%, ${color} 45%, ${shade(color, -0.45)} 100%)` }}
    >
      <div className="absolute inset-0 bg-dots opacity-40" />
      <div className="absolute -right-10 -top-12 size-44 rounded-full bg-white/15 blur-[1px] transition-transform duration-700 group-hover:scale-110" />
      <div className="absolute -bottom-16 -left-8 size-40 rounded-full bg-black/10" />
      <svg className="absolute bottom-0 left-0 h-1/2 w-full opacity-25" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 70 C 80 30, 160 100, 240 60 S 360 30, 400 50 L400 100 L0 100 Z" fill="white" />
      </svg>
      <Icon
        className={cn('absolute text-white/90 drop-shadow-lg transition-transform duration-500 group-hover:rotate-[-6deg] group-hover:scale-110', s.icon)}
        strokeWidth={size === 'xs' ? 2 : 1.4}
      />
      {course?.code && <span className={cn('absolute font-black tracking-tight text-white/95 drop-shadow', s.code)}>{course.code}</span>}
    </div>
  );
}

export function StatusBadge({ status }) {
  const tone = { open: 'green', draft: 'amber', closed: 'slate' }[status] || 'slate';
  return (
    <Badge tone={tone} dot>
      {STATUS_LABELS[status] || status}
    </Badge>
  );
}

export function LevelBadge({ level, className }) {
  const tone = { beginner: 'sky', intermediate: 'violet', advanced: 'pink' }[level] || 'slate';
  return (
    <Badge tone={tone} className={className}>
      {LEVEL_LABELS[level] || level}
    </Badge>
  );
}

const TYPE_STYLES = {
  pdf: { icon: FileText, cls: 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400' },
  video: { icon: CirclePlay, cls: 'bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400' },
  reading: { icon: BookOpen, cls: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400' },
};

export function LessonTypeIcon({ type, className, size = 'md' }) {
  const { icon: Icon, cls } = TYPE_STYLES[type] || TYPE_STYLES.reading;
  return (
    <span className={cn('grid shrink-0 place-items-center rounded-xl', size === 'sm' ? 'size-8' : 'size-10', cls, className)}>
      <Icon className={size === 'sm' ? 'size-4' : 'size-5'} />
    </span>
  );
}

export function CourseCard({ course, to, progress, footer, className, style }) {
  const enrolled = progress !== undefined && progress !== null;
  return (
    <Link
      to={to || `/courses/${course._id}`}
      style={style}
      className={cn(
        'card group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgb(79_70_229/0.35)] animate-fade-up',
        className,
      )}
    >
      <div className="relative">
        <CourseCover course={course} className="aspect-[16/8.5]" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <LevelBadge level={course.level} className="bg-white/90 ring-0 backdrop-blur dark:bg-slate-900/80" />
        </div>
        {course.isEnrolled && !enrolled && (
          <span className="absolute right-3 top-3 rounded-full bg-emerald-500 px-2.5 py-0.5 text-xs font-bold text-white shadow-lg">Đã ghi danh</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold" style={{ color: course.category?.color }}>
          <span className="size-2 rounded-full" style={{ background: course.category?.color }} />
          {course.category?.name}
        </div>
        <h3 className="line-clamp-2 text-[17px] font-bold leading-snug tracking-tight text-slate-900 transition-colors group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
          {course.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{course.summary}</p>
        <div className="mt-auto pt-4">
          {enrolled ? (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-slate-500">
                <span>Tiến độ</span>
                <span className={progress === 100 ? 'text-emerald-600' : 'text-brand-600 dark:text-brand-400'}>{progress}%</span>
              </div>
              <ProgressBar value={progress} />
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-white/5">
              <div className="flex min-w-0 items-center gap-2">
                <Avatar name={course.teacher?.name} size="xs" />
                <span className="truncate text-xs font-semibold text-slate-600 dark:text-slate-300">{course.teacher?.name}</span>
              </div>
              <div className="flex shrink-0 items-center gap-3 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1">
                  <Layers className="size-3.5" />
                  {course.lessonCount ?? 0}
                </span>
                <span className="flex items-center gap-1">
                  <UsersRound className="size-3.5" />
                  {course.studentCount ?? 0}
                </span>
              </div>
            </div>
          )}
          {footer}
        </div>
      </div>
    </Link>
  );
}

export function CourseCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton aspect-[16/8.5] rounded-none" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-3 w-24" />
        <div className="skeleton h-5 w-4/5" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-2/3" />
        <div className="skeleton mt-4 h-8 w-full" />
      </div>
    </div>
  );
}

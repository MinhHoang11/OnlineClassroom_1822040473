// Danh sách khóa học đang mở: tìm kiếm, lọc theo danh mục / trình độ, sắp xếp, phân trang
import { LayoutGrid, Search, SearchX, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { CourseCard, CourseCardSkeleton, categoryIcon } from '../components/course';
import { Select } from '../components/form';
import { Button, EmptyState, Pagination } from '../components/ui';
import { useDebounce, useTitle } from '../hooks';
import { fetchCatalog } from '../store/courseSlice';
import { cn } from '../utils/cn';
import { LEVEL_LABELS, SORT_OPTIONS } from '../utils/constants';

export default function CatalogPage() {
  useTitle('Khám phá khóa học');
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const { items, pagination, status, error } = useSelector((s) => s.courses.catalog);
  const categories = useSelector((s) => s.courses.categories);
  const user = useSelector((s) => s.auth.user);
  const [q, setQ] = useState(params.get('q') || '');
  const debounced = useDebounce(q.trim());

  const category = params.get('category') || '';
  const level = params.get('level') || '';
  const sort = params.get('sort') || 'newest';
  const page = Number(params.get('page')) || 1;

  const update = (patch) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === undefined || v === '') next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if (debounced !== (params.get('q') || '')) update({ q: debounced, page: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const query = params.toString();
  useEffect(() => {
    dispatch(fetchCatalog({ q: params.get('q') || undefined, category: category || undefined, level: level || undefined, sort, page, limit: 9 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, query, user?._id]);

  const activeCategory = categories.find((c) => c.slug === category);
  const loading = status === 'loading';
  const hasFilter = Boolean(params.get('q') || category || level);

  return (
    <div className={cn(!user && 'mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8')}>
      {/* Banner tìm kiếm */}
      <div className="relative mb-8 overflow-hidden rounded-[2rem] bg-linear-to-br from-slate-900 via-brand-950 to-violet-950 px-6 py-10 text-white shadow-xl sm:px-10">
        <div className="absolute inset-0 bg-dots opacity-15" />
        <div className="absolute -right-20 -top-24 size-80 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="relative max-w-2xl animate-fade-up">
          <p className="flex items-center gap-2 text-sm font-semibold text-brand-200">
            <LayoutGrid className="size-4" /> {activeCategory ? activeCategory.name : 'Tất cả khóa học'}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Khám phá khóa học</h1>
          <p className="mt-2 text-slate-300">Tìm lớp học phù hợp, ghi danh và bắt đầu học ngay hôm nay.</p>
          <div className="relative mt-6">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm theo tên khóa học, mã lớp..."
              className="h-14 w-full rounded-2xl border border-white/10 bg-white pl-12 pr-12 text-[15px] text-slate-900 shadow-2xl outline-none ring-brand-400/40 transition focus:ring-4"
            />
            {q && (
              <button type="button" onClick={() => setQ('')} className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 hover:bg-slate-100" aria-label="Xóa tìm kiếm">
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Danh mục */}
      <div className="-mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-2 scrollbar-none lg:flex-wrap lg:overflow-visible">
        <button
          type="button"
          onClick={() => update({ category: null, page: null })}
          className={cn(
            'shrink-0 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-all',
            !category ? 'border-transparent bg-slate-900 text-white shadow-lg dark:bg-white dark:text-slate-900' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:text-slate-300',
          )}
        >
          Tất cả
        </button>
        {categories.map((c) => {
          const Icon = categoryIcon(c.slug);
          const active = c.slug === category;
          return (
            <button
              key={c._id}
              type="button"
              onClick={() => update({ category: active ? null : c.slug, page: null })}
              className={cn(
                'flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-all',
                active ? 'border-transparent text-white shadow-lg' : 'border-slate-200 bg-white text-slate-600 hover:-translate-y-0.5 hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:text-slate-300',
              )}
              style={active ? { background: c.color, boxShadow: `0 10px 24px -10px ${c.color}` } : undefined}
            >
              <Icon className="size-4" style={active ? undefined : { color: c.color }} />
              {c.name}
              <span className={cn('rounded-full px-1.5 text-xs', active ? 'bg-white/25' : 'bg-slate-100 text-slate-500 dark:bg-white/10')}>{c.openCourseCount}</span>
            </button>
          );
        })}
      </div>

      {/* Thanh công cụ */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {loading ? 'Đang tìm...' : (
            <>
              Tìm thấy <b className="text-slate-900 dark:text-white">{pagination?.total ?? 0}</b> khóa học
              {params.get('q') && <> cho “<b className="text-slate-900 dark:text-white">{params.get('q')}</b>”</>}
            </>
          )}
        </p>
        <div className="flex gap-2">
          <Select value={level} onChange={(e) => update({ level: e.target.value, page: null })} className="w-40">
            <option value="">Mọi trình độ</option>
            {Object.entries(LEVEL_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </Select>
          <Select value={sort} onChange={(e) => update({ sort: e.target.value, page: null })} className="w-48">
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </Select>
        </div>
      </div>

      {error ? (
        <EmptyState icon={SearchX} title="Không tải được danh sách khóa học" description={error} action={<Button onClick={() => dispatch(fetchCatalog({ sort, page }))}>Thử lại</Button>} />
      ) : loading && !items.length ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => <CourseCardSkeleton key={i} />)}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="Không tìm thấy khóa học phù hợp"
          description="Hãy thử từ khóa khác hoặc bỏ bớt bộ lọc."
          action={hasFilter && <Button variant="soft" onClick={() => { setQ(''); setParams({}, { replace: true }); }}>Xóa bộ lọc</Button>}
        />
      ) : (
        <div className={cn('grid gap-6 transition-opacity sm:grid-cols-2 xl:grid-cols-3', loading && 'opacity-60')}>
          {items.map((c, i) => (
            <CourseCard key={c._id} course={c} style={{ animationDelay: `${i * 60}ms` }} />
          ))}
        </div>
      )}

      <Pagination className="mt-10" pagination={pagination} onChange={(p) => { update({ page: p }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
    </div>
  );
}

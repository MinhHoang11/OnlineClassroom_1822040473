// Admin quản lý danh mục khóa học: thêm, sửa (tên, mô tả, màu), xóa
import { Check, PencilLine, Plus, Save, Tags, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { categoryApi } from '../../api';
import { getFieldErrors } from '../../api/client';
import { categoryIcon } from '../../components/course';
import { Field, Input, Textarea } from '../../components/form';
import { Modal, useConfirm } from '../../components/Modal';
import { Button, Card, EmptyState, PageHeader } from '../../components/ui';
import { useAction, useTitle } from '../../hooks';
import { fetchCategories } from '../../store/courseSlice';
import { cn } from '../../utils/cn';
import { PALETTE } from '../../utils/constants';
import { shade } from '../../utils/format';

export default function CategoriesPage() {
  useTitle('Danh mục khóa học');
  const dispatch = useDispatch();
  const categories = useSelector((s) => s.courses.categories);
  const confirm = useConfirm();
  const [run, saving] = useAction();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', color: PALETTE[0] });
  const [errors, setErrors] = useState({});

  const openModal = (c) => {
    setModal(c || 'new');
    setErrors({});
    setForm(c ? { name: c.name, description: c.description || '', color: c.color } : { name: '', description: '', color: PALETTE[categories.length % PALETTE.length] });
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setErrors({ name: 'Vui lòng nhập tên danh mục' });
    setErrors({});
    const res = await run(async () => {
      try {
        return modal === 'new' ? await categoryApi.create(form) : await categoryApi.update(modal._id, form);
      } catch (err) {
        setErrors(getFieldErrors(err));
        throw err;
      }
    });
    if (res) {
      setModal(null);
      dispatch(fetchCategories());
    }
  };

  const remove = async (c) => {
    const ok = await confirm({ title: `Xóa danh mục “${c.name}”?`, message: c.courseCount ? `Danh mục đang có ${c.courseCount} khóa học nên hệ thống sẽ từ chối xóa.` : 'Danh mục chưa có khóa học nào, có thể xóa an toàn.', confirmText: 'Xóa danh mục', icon: Trash2 });
    if (ok && (await run(() => categoryApi.remove(c._id)))) dispatch(fetchCategories());
  };

  return (
    <div>
      <PageHeader eyebrow="Quản trị hệ thống" title="Danh mục khóa học" description="Danh mục giúp sinh viên lọc và tìm khóa học nhanh hơn." actions={<Button icon={Plus} onClick={() => openModal(null)}>Thêm danh mục</Button>} />

      {!categories.length ? (
        <EmptyState icon={Tags} title="Chưa có danh mục" action={<Button icon={Plus} onClick={() => openModal(null)}>Thêm danh mục</Button>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((c, i) => {
            const Icon = categoryIcon(c.slug);
            return (
              <Card key={c._id} className="group overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
                <div className="relative h-24 overflow-hidden" style={{ background: `linear-gradient(135deg, ${shade(c.color, 0.15)}, ${c.color} 50%, ${shade(c.color, -0.45)})` }}>
                  <div className="absolute inset-0 bg-dots opacity-30" />
                  <div className="absolute -right-6 -top-8 size-28 rounded-full bg-white/15 transition-transform duration-500 group-hover:scale-125" />
                  <Icon className="absolute bottom-3 right-4 size-12 text-white/90" strokeWidth={1.5} />
                  <span className="absolute left-4 top-3 rounded-full bg-black/15 px-2.5 py-0.5 font-mono text-[11px] text-white/90 backdrop-blur">/{c.slug}</span>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-bold">{c.name}</h3>
                  <p className="mt-1 line-clamp-2 min-h-10 text-sm text-slate-500 dark:text-slate-400">{c.description || 'Chưa có mô tả'}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-white/5">
                    <p className="text-sm text-slate-500">
                      <b className="text-slate-900 dark:text-white">{c.courseCount}</b> khóa học · <b className="text-emerald-600">{c.openCourseCount}</b> đang mở
                    </p>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon-sm" onClick={() => openModal(c)} aria-label="Sửa" title="Sửa"><PencilLine className="size-4" /></Button>
                      <Button variant="ghost" size="icon-sm" className="hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10" onClick={() => remove(c)} aria-label="Xóa" title="Xóa"><Trash2 className="size-4" /></Button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        icon={modal === 'new' ? Plus : PencilLine}
        title={modal === 'new' ? 'Thêm danh mục' : 'Sửa danh mục'}
        footer={
          <>
            <Button variant="outline" onClick={() => setModal(null)}>Hủy</Button>
            <Button type="submit" form="category-form" loading={saving} icon={Save}>Lưu danh mục</Button>
          </>
        }
      >
        <form id="category-form" onSubmit={save} className="space-y-5">
          <Field label="Tên danh mục" required error={errors.name}>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="VD: Lập trình Web" error={errors.name} maxLength={60} />
          </Field>
          <Field label="Mô tả" error={errors.description}>
            <Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={300} placeholder="Mô tả ngắn về nhóm khóa học" />
          </Field>
          <Field label="Màu nhận diện" error={errors.color}>
            <div className="flex flex-wrap gap-2">
              {PALETTE.map((p) => (
                <button key={p} type="button" onClick={() => setForm({ ...form, color: p })} className={cn('grid size-9 place-items-center rounded-xl transition-transform hover:scale-110', form.color === p && 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900')} style={{ background: p }} aria-label={p}>
                  {form.color === p && <Check className="size-4 text-white" />}
                </button>
              ))}
            </div>
          </Field>
          <div className="overflow-hidden rounded-2xl" style={{ background: `linear-gradient(135deg, ${shade(form.color, 0.15)}, ${form.color} 50%, ${shade(form.color, -0.45)})` }}>
            <p className="p-4 text-sm font-bold text-white">Xem trước: {form.name || 'Tên danh mục'}</p>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// Tạo / sửa khóa học (giảng viên), có xem trước thẻ khóa học trực tiếp
import { ArrowLeft, CircleAlert, Eye, ImagePlus, ListPlus, PencilLine, Save, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { courseApi } from '../../api';
import { getErrorMessage, getFieldErrors } from '../../api/client';
import { CourseCard } from '../../components/course';
import { Field, FileDropzone, Input, Segmented, Select, Textarea } from '../../components/form';
import Markdown from '../../components/Markdown';
import { Button, Card, EmptyState, PageHeader, PageLoader } from '../../components/ui';
import { useTitle } from '../../hooks';
import { fetchTeaching } from '../../store/courseSlice';
import { toast } from '../../store/uiSlice';
import { LEVEL_LABELS, STATUS_LABELS } from '../../utils/constants';

const EMPTY = { title: '', code: '', category: '', level: 'beginner', status: 'draft', summary: '', description: '', outcomes: [''], maxStudents: 0, startDate: '', endDate: '' };
// Ngày theo giờ địa phương dạng YYYY-MM-DD cho ô <input type="date">
const toDateInput = (d) => {
  if (!d) return '';
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};

export default function CourseFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  useTitle(editing ? 'Sửa khóa học' : 'Tạo khóa học');
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const categories = useSelector((s) => s.courses.categories);
  const [form, setForm] = useState(EMPTY);
  const [thumb, setThumb] = useState(null);
  const [existingThumb, setExistingThumb] = useState(null);
  const [removeThumb, setRemoveThumb] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (!editing) return;
    courseApi
      .get(id)
      .then(({ data: c }) => {
        if (!c.canManage) throw new Error('Bạn chỉ được sửa khóa học do mình phụ trách');
        setForm({
          title: c.title, code: c.code || '', category: c.category?._id || '', level: c.level, status: c.status, summary: c.summary || '',
          description: c.description || '', outcomes: c.outcomes?.length ? c.outcomes : [''], maxStudents: c.maxStudents || 0,
          startDate: toDateInput(c.startDate), endDate: toDateInput(c.endDate),
        });
        setExistingThumb(c.thumbnail || null);
      })
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [editing, id]);

  const thumbUrl = useMemo(() => (thumb ? URL.createObjectURL(thumb) : null), [thumb]);
  useEffect(() => () => thumbUrl && URL.revokeObjectURL(thumbUrl), [thumbUrl]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e?.target ? e.target.value : e }));
  const setOutcome = (i, v) => setForm((f) => ({ ...f, outcomes: f.outcomes.map((o, j) => (j === i ? v : o)) }));
  const category = categories.find((c) => c._id === form.category);
  const previewCourse = {
    _id: 'preview', title: form.title || 'Tên khóa học của bạn', code: form.code.toUpperCase() || 'MÃ LỚP', summary: form.summary || form.description.slice(0, 160) || 'Mô tả ngắn sẽ hiển thị ở đây.',
    level: form.level, category: category || { name: 'Chưa chọn danh mục', color: '#94a3b8' }, teacher: { name: user.name },
    thumbnail: thumbUrl || (removeThumb ? null : existingThumb), lessonCount: 0, studentCount: 0,
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.title.trim().length < 5) errs.title = 'Tên khóa học phải có ít nhất 5 ký tự';
    if (!form.category) errs.category = 'Vui lòng chọn danh mục';
    if (!form.description.trim()) errs.description = 'Vui lòng nhập mô tả khóa học';
    if (form.startDate && form.endDate && form.endDate < form.startDate) errs.endDate = 'Ngày kết thúc phải sau ngày bắt đầu';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const values = {
      ...form,
      outcomes: form.outcomes.map((o) => o.trim()).filter(Boolean),
      maxStudents: Number(form.maxStudents) || 0,
      thumbnail: thumb || undefined,
      ...(editing && removeThumb && !thumb && { removeThumbnail: true }),
    };
    setSaving(true);
    try {
      const res = editing ? await courseApi.update(id, values) : await courseApi.create(values);
      dispatch(toast.success(res.message));
      dispatch(fetchTeaching());
      navigate(`/teacher/courses/${res.data._id}`);
    } catch (err) {
      setErrors(getFieldErrors(err));
      dispatch(toast.error(getErrorMessage(err)));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;
  if (loadError) return <EmptyState icon={CircleAlert} title="Không thể sửa khóa học" description={loadError} action={<Button to="/teacher">Về bảng điều khiển</Button>} />;

  return (
    <div>
      <PageHeader
        eyebrow={editing ? 'Chỉnh sửa' : 'Khóa học mới'}
        title={editing ? 'Sửa thông tin khóa học' : 'Tạo khóa học mới'}
        description="Điền thông tin cơ bản; tài liệu và bài tập được thêm ở trang quản lý khóa học."
        actions={<Button variant="ghost" icon={ArrowLeft} onClick={() => navigate(-1)}>Quay lại</Button>}
      />
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card className="space-y-5 p-6 sm:p-8">
            <h2 className="text-lg font-bold">Thông tin chung</h2>
            <div className="grid gap-5 sm:grid-cols-[1fr_180px]">
              <Field label="Tên khóa học" required error={errors.title}>
                <Input value={form.title} onChange={set('title')} placeholder="VD: Phát triển ứng dụng Web với MERN Stack" error={errors.title} maxLength={120} />
              </Field>
              <Field label="Mã lớp" error={errors.code} hint="VD: WEB301">
                <Input value={form.code} onChange={set('code')} placeholder="WEB301" className="uppercase" maxLength={20} />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Danh mục" required error={errors.category}>
                <Select value={form.category} onChange={set('category')}>
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </Select>
              </Field>
              <Field label="Sĩ số tối đa" hint="Nhập 0 nếu không giới hạn" error={errors.maxStudents}>
                <Input type="number" min={0} value={form.maxStudents} onChange={set('maxStudents')} />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Trình độ">
                <Segmented value={form.level} onChange={set('level')} options={Object.entries(LEVEL_LABELS).map(([value, label]) => ({ value, label }))} />
              </Field>
              <Field label="Trạng thái" hint="Chỉ khóa học Đang mở mới hiển thị để sinh viên ghi danh">
                <Segmented value={form.status} onChange={set('status')} options={Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))} />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Ngày bắt đầu" error={errors.startDate}>
                <Input type="date" value={form.startDate} onChange={set('startDate')} />
              </Field>
              <Field label="Ngày kết thúc" error={errors.endDate}>
                <Input type="date" value={form.endDate} onChange={set('endDate')} />
              </Field>
            </div>
          </Card>

          <Card className="space-y-5 p-6 sm:p-8">
            <h2 className="text-lg font-bold">Giới thiệu khóa học</h2>
            <Field label="Mô tả ngắn" hint={`${form.summary.length}/200 · hiển thị trên thẻ khóa học (để trống sẽ tự lấy từ mô tả chi tiết)`} error={errors.summary}>
              <Textarea rows={2} value={form.summary} onChange={set('summary')} maxLength={200} className="min-h-0" placeholder="Một câu giới thiệu hấp dẫn về khóa học" />
            </Field>
            <Field label="Mô tả chi tiết" required error={errors.description}>
              <div className="mb-2 flex justify-end">
                <Segmented size="sm" value={preview ? 'p' : 'e'} onChange={(v) => setPreview(v === 'p')} options={[{ value: 'e', label: 'Soạn thảo', icon: PencilLine }, { value: 'p', label: 'Xem trước', icon: Eye }]} />
              </div>
              {preview ? (
                <div className="min-h-48 rounded-xl border border-slate-200 p-4 dark:border-white/10"><Markdown size="sm">{form.description || '_Chưa có nội dung_'}</Markdown></div>
              ) : (
                <Textarea rows={8} value={form.description} onChange={set('description')} placeholder="Hỗ trợ Markdown: **in đậm**, - danh sách, ## tiêu đề..." />
              )}
            </Field>
            <Field label="Mục tiêu khóa học" hint="Hiển thị ở mục “Bạn sẽ học được gì?”">
              <div className="space-y-2">
                {form.outcomes.map((o, i) => (
                  <div key={i} className="flex gap-2">
                    <Input value={o} onChange={(e) => setOutcome(i, e.target.value)} placeholder={`Mục tiêu ${i + 1}`} maxLength={200} />
                    <Button variant="ghost" size="icon" aria-label="Xóa mục tiêu" onClick={() => setForm((f) => ({ ...f, outcomes: f.outcomes.length > 1 ? f.outcomes.filter((_, j) => j !== i) : [''] }))}>
                      <X className="size-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="soft" size="sm" icon={ListPlus} onClick={() => setForm((f) => ({ ...f, outcomes: [...f.outcomes, ''] }))} disabled={form.outcomes.length >= 10}>
                  Thêm mục tiêu
                </Button>
              </div>
            </Field>
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-24 lg:h-fit">
          <Card className="space-y-4 p-5">
            <h2 className="flex items-center gap-2 font-bold"><ImagePlus className="size-5 text-brand-600" /> Ảnh bìa</h2>
            <FileDropzone
              file={thumb}
              onChange={(f) => { setThumb(f); setRemoveThumb(false); }}
              existing={!thumb && existingThumb && !removeThumb ? { originalName: 'Ảnh bìa hiện tại' } : null}
              onRemoveExisting={() => setRemoveThumb(true)}
              accept=".png,.jpg,.jpeg,.webp"
              hint="PNG, JPG, WEBP. Không có ảnh sẽ tự tạo ảnh bìa theo màu danh mục."
              compact
            />
            {removeThumb && <p className="flex items-center gap-1.5 text-xs text-amber-600"><Trash2 className="size-3.5" /> Ảnh bìa hiện tại sẽ bị xóa khi lưu</p>}
          </Card>
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Xem trước thẻ khóa học</p>
            <div className="pointer-events-none">
              <CourseCard course={previewCourse} />
            </div>
          </div>
          <Button type="submit" size="lg" className="w-full" loading={saving} icon={Save}>
            {editing ? 'Lưu thay đổi' : 'Tạo khóa học'}
          </Button>
        </div>
      </form>
    </div>
  );
}

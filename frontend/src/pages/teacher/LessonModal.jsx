// Hộp thoại thêm / sửa tài liệu: PDF, link video hoặc bài đọc (Markdown)
import { BookOpen, CirclePlay, Eye, FileText, PencilLine, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { courseApi, lessonApi } from '../../api';
import { getErrorMessage, getFieldErrors } from '../../api/client';
import { Field, FileDropzone, Input, Segmented, Textarea } from '../../components/form';
import Markdown from '../../components/Markdown';
import { Modal } from '../../components/Modal';
import { Button } from '../../components/ui';
import { cn } from '../../utils/cn';
import { youtubeId } from '../../utils/format';

const TYPES = [
  { value: 'pdf', label: 'Tài liệu PDF', text: 'Tải tệp .pdf lên', icon: FileText, cls: 'from-rose-500 to-pink-500' },
  { value: 'video', label: 'Video', text: 'Dán link YouTube / video', icon: CirclePlay, cls: 'from-sky-500 to-cyan-500' },
  { value: 'reading', label: 'Bài đọc', text: 'Soạn nội dung Markdown', icon: BookOpen, cls: 'from-emerald-500 to-teal-500' },
];

export default function LessonModal({ open, onClose, courseId, lesson, onSaved }) {
  const [form, setForm] = useState({});
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      type: lesson?.type || 'pdf',
      title: lesson?.title || '',
      description: lesson?.description || '',
      duration: lesson?.duration ?? '',
      videoUrl: lesson?.videoUrl || '',
      content: lesson?.content || '',
    });
    setFile(null);
    setErrors({});
    setMessage('');
    setPreview(false);
  }, [open, lesson]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e?.target ? e.target.value : e }));
  const vid = youtubeId(form.videoUrl || '');

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.title?.trim()) errs.title = 'Vui lòng nhập tiêu đề';
    if (form.type === 'pdf' && !file && !lesson?.file) errs.file = 'Vui lòng chọn tệp PDF';
    if (form.type === 'video' && !/^https?:\/\/\S+$/i.test(form.videoUrl.trim())) errs.videoUrl = 'Link video phải bắt đầu bằng http:// hoặc https://';
    if (form.type === 'reading' && !form.content.trim()) errs.content = 'Vui lòng nhập nội dung bài đọc';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const values = {
      title: form.title.trim(),
      type: form.type,
      description: form.description,
      duration: form.duration === '' ? '' : Number(form.duration),
      ...(form.type === 'video' && { videoUrl: form.videoUrl.trim() }),
      ...(form.type === 'reading' && { content: form.content }),
      ...(form.type === 'pdf' && file && { file }),
    };
    setSaving(true);
    setMessage('');
    try {
      const res = lesson ? await lessonApi.update(lesson._id, values) : await courseApi.createLesson(courseId, values);
      onSaved(res);
    } catch (err) {
      setErrors(getFieldErrors(err));
      setMessage(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      icon={lesson ? PencilLine : FileText}
      title={lesson ? 'Sửa tài liệu' : 'Thêm tài liệu mới'}
      description="Tài liệu sẽ xuất hiện ngay trong danh sách bài học của sinh viên."
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button type="submit" form="lesson-form" loading={saving} icon={Save}>{lesson ? 'Lưu thay đổi' : 'Thêm tài liệu'}</Button>
        </>
      }
    >
      <form id="lesson-form" onSubmit={submit} className="space-y-5">
        <div className="grid grid-cols-3 gap-3">
          {TYPES.map((t) => {
            const active = form.type === t.value;
            return (
              <button
                key={t.value}
                type="button"
                onClick={() => setForm((f) => ({ ...f, type: t.value }))}
                className={cn(
                  'flex flex-col items-center gap-2 rounded-2xl border-2 p-4 text-center transition-all',
                  active ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-500/10' : 'border-slate-200 hover:border-slate-300 dark:border-white/10',
                )}
              >
                <span className={cn('grid size-11 place-items-center rounded-xl bg-linear-to-br text-white shadow-lg', t.cls)}>
                  <t.icon className="size-5" />
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">{t.label}</span>
                <span className="hidden text-xs text-slate-500 sm:block">{t.text}</span>
              </button>
            );
          })}
        </div>

        {message && <p className="rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{message}</p>}

        <div className="grid gap-5 sm:grid-cols-[1fr_140px]">
          <Field label="Tiêu đề" required error={errors.title}>
            <Input value={form.title || ''} onChange={set('title')} placeholder="VD: Bài 1 – Kiến trúc ứng dụng MERN" error={errors.title} maxLength={150} />
          </Field>
          <Field label="Thời lượng (phút)" error={errors.duration}>
            <Input type="number" min={0} value={form.duration ?? ''} onChange={set('duration')} placeholder="30" />
          </Field>
        </div>
        <Field label="Mô tả ngắn" error={errors.description}>
          <Input value={form.description || ''} onChange={set('description')} placeholder="Nội dung chính của bài học" maxLength={500} />
        </Field>

        {form.type === 'pdf' && (
          <Field label="Tệp PDF" required error={errors.file} hint="Chỉ nhận tệp .pdf, tối đa 20 MB">
            <FileDropzone file={file} onChange={setFile} existing={!file ? lesson?.file : null} accept=".pdf,application/pdf" hint="Tệp PDF bài giảng, slide..." />
          </Field>
        )}

        {form.type === 'video' && (
          <Field label="Link video" required error={errors.videoUrl} hint="Hỗ trợ nhúng trực tiếp video YouTube">
            <Input value={form.videoUrl || ''} onChange={set('videoUrl')} placeholder="https://www.youtube.com/watch?v=..." error={errors.videoUrl} />
            {vid && (
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-slate-50 p-2 dark:bg-white/5">
                <img src={`https://i.ytimg.com/vi/${vid}/mqdefault.jpg`} alt="Ảnh xem trước video" className="h-16 w-28 rounded-xl object-cover" />
                <p className="text-sm font-semibold text-emerald-600">✓ Nhận diện được video YouTube</p>
              </div>
            )}
          </Field>
        )}

        {form.type === 'reading' && (
          <Field label="Nội dung bài đọc" required error={errors.content}>
            <div className="mb-2 flex justify-end">
              <Segmented size="sm" value={preview ? 'p' : 'e'} onChange={(v) => setPreview(v === 'p')} options={[{ value: 'e', label: 'Soạn thảo', icon: PencilLine }, { value: 'p', label: 'Xem trước', icon: Eye }]} />
            </div>
            {preview ? (
              <div className="max-h-80 min-h-56 overflow-auto rounded-xl border border-slate-200 p-4 dark:border-white/10"><Markdown size="sm">{form.content || '_Chưa có nội dung_'}</Markdown></div>
            ) : (
              <Textarea rows={11} value={form.content || ''} onChange={set('content')} className="font-mono text-[13px]" placeholder={'## Tiêu đề\n\nNội dung bài đọc, hỗ trợ **Markdown**, danh sách, bảng và khối code.'} />
            )}
          </Field>
        )}
      </form>
    </Modal>
  );
}

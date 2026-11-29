// Hộp thoại tạo / sửa bài tập
import { ClipboardPlus, FileText, PencilLine, Save, Type, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { assignmentApi, courseApi } from '../../api';
import { getErrorMessage, getFieldErrors } from '../../api/client';
import { Field, FileDropzone, Input, Segmented, Switch, Textarea } from '../../components/form';
import { Modal } from '../../components/Modal';
import { Button } from '../../components/ui';

const pad = (n) => String(n).padStart(2, '0');
const toLocalInput = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}T${pad(x.getHours())}:${pad(x.getMinutes())}`;
};
const defaultDue = () => {
  const d = new Date(Date.now() + 7 * 86400000);
  d.setHours(23, 59, 0, 0);
  return toLocalInput(d);
};

export default function AssignmentModal({ open, onClose, courseId, assignment, onSaved }) {
  const [form, setForm] = useState({});
  const [file, setFile] = useState(null);
  const [removeAttachment, setRemoveAttachment] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      title: assignment?.title || '',
      description: assignment?.description || '',
      dueDate: assignment ? toLocalInput(assignment.dueDate) : defaultDue(),
      maxScore: assignment?.maxScore ?? 10,
      submissionType: assignment?.submissionType || 'both',
      allowLate: assignment?.allowLate ?? true,
    });
    setFile(null);
    setRemoveAttachment(false);
    setErrors({});
    setMessage('');
  }, [open, assignment]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e?.target ? e.target.value : e }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.title.trim()) errs.title = 'Vui lòng nhập tên bài tập';
    if (!form.description.trim()) errs.description = 'Vui lòng nhập yêu cầu bài tập';
    if (!form.dueDate) errs.dueDate = 'Vui lòng chọn hạn nộp';
    const max = Number(form.maxScore);
    if (!max || max < 1 || max > 100) errs.maxScore = 'Điểm tối đa từ 1 đến 100';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const values = {
      ...form,
      title: form.title.trim(),
      dueDate: new Date(form.dueDate).toISOString(),
      maxScore: max,
      attachment: file || undefined,
      ...(assignment && removeAttachment && !file && { removeAttachment: true }),
    };
    setSaving(true);
    setMessage('');
    try {
      const res = assignment ? await assignmentApi.update(assignment._id, values) : await courseApi.createAssignment(courseId, values);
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
      icon={assignment ? PencilLine : ClipboardPlus}
      title={assignment ? 'Sửa bài tập' : 'Tạo bài tập mới'}
      description="Sinh viên trong lớp sẽ thấy bài tập và hạn nộp ngay sau khi lưu."
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button type="submit" form="assignment-form" loading={saving} icon={Save}>{assignment ? 'Lưu thay đổi' : 'Tạo bài tập'}</Button>
        </>
      }
    >
      <form id="assignment-form" onSubmit={submit} className="space-y-5">
        {message && <p className="rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{message}</p>}
        <Field label="Tên bài tập" required error={errors.title}>
          <Input value={form.title || ''} onChange={set('title')} placeholder="VD: Bài tập 1 – Xây dựng REST API" error={errors.title} maxLength={150} />
        </Field>
        <Field label="Yêu cầu bài tập" required error={errors.description} hint="Hỗ trợ Markdown (danh sách, in đậm, khối code...)">
          <Textarea rows={6} value={form.description || ''} onChange={set('description')} placeholder="Mô tả yêu cầu, tiêu chí chấm điểm, hình thức nộp..." />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Hạn nộp" required error={errors.dueDate}>
            <Input type="datetime-local" value={form.dueDate || ''} onChange={set('dueDate')} />
          </Field>
          <Field label="Điểm tối đa" required error={errors.maxScore}>
            <Input type="number" min={1} max={100} value={form.maxScore ?? ''} onChange={set('maxScore')} />
          </Field>
        </div>
        <Field label="Hình thức nộp bài">
          <Segmented
            value={form.submissionType}
            onChange={set('submissionType')}
            options={[
              { value: 'both', label: 'Tệp hoặc văn bản', icon: FileText },
              { value: 'file', label: 'Chỉ nộp tệp', icon: Upload },
              { value: 'text', label: 'Chỉ văn bản', icon: Type },
            ]}
          />
        </Field>
        <Switch checked={Boolean(form.allowLate)} onChange={set('allowLate')} label="Cho phép nộp trễ" description="Bài nộp sau hạn vẫn được nhận nhưng bị đánh dấu “Nộp trễ”." />
        <Field label="Tệp đề bài (không bắt buộc)" hint="PDF, Word, ZIP... tối đa 20 MB">
          <FileDropzone
            file={file}
            onChange={(f) => { setFile(f); setRemoveAttachment(false); }}
            existing={!file && !removeAttachment ? assignment?.attachment : null}
            onRemoveExisting={() => setRemoveAttachment(true)}
            compact
          />
        </Field>
      </form>
    </Modal>
  );
}

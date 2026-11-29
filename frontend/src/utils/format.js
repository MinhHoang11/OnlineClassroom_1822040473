// Định dạng ngày giờ, dung lượng, điểm theo kiểu Việt Nam
const dateFmt = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
const dateTimeFmt = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
const longDateFmt = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export const formatDate = (d) => (d ? dateFmt.format(new Date(d)) : '—');
export const formatDateTime = (d) => (d ? dateTimeFmt.format(new Date(d)) : '—');
export const formatLongDate = (d = new Date()) => longDateFmt.format(new Date(d));

export function timeAgo(d) {
  if (!d) return '—';
  const diff = (Date.now() - new Date(d).getTime()) / 1000;
  if (diff < 60) return 'vừa xong';
  if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)} ngày trước`;
  return formatDate(d);
}

// Thời gian còn lại tới hạn nộp
export function timeLeft(due) {
  const ms = new Date(due).getTime() - Date.now();
  const abs = Math.abs(ms);
  const days = Math.floor(abs / 86400000);
  const hours = Math.floor((abs % 86400000) / 3600000);
  const minutes = Math.floor((abs % 3600000) / 60000);
  const parts = days ? `${days} ngày${hours ? ` ${hours} giờ` : ''}` : hours ? `${hours} giờ${minutes ? ` ${minutes} phút` : ''}` : `${minutes || 1} phút`;
  return { overdue: ms < 0, urgent: ms >= 0 && ms < 2 * 86400000, text: ms < 0 ? `Quá hạn ${parts}` : `Còn ${parts}` };
}

export function formatSize(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export const formatScore = (s) => (s === null || s === undefined ? '—' : Number(s).toLocaleString('vi-VN', { maximumFractionDigits: 2 }));

export function formatDuration(minutes) {
  if (!minutes) return '';
  if (minutes < 60) return `${minutes} phút`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} giờ ${m} phút` : `${h} giờ`;
}

export const formatNumber = (n) => Number(n || 0).toLocaleString('vi-VN');

export function initials(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export const firstName = (name = '') => name.trim().split(/\s+/).pop() || name;

export function greeting() {
  const h = new Date().getHours();
  if (h < 11) return 'Chào buổi sáng';
  if (h < 13) return 'Chào buổi trưa';
  if (h < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

// Lấy ID video YouTube từ nhiều dạng link
export function youtubeId(url = '') {
  const m =
    url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i) || [];
  return m[1] || null;
}

// Xếp loại theo thang 10
export function gradeLabel(score10) {
  if (score10 === null || score10 === undefined) return null;
  if (score10 >= 9) return { label: 'Xuất sắc', tone: 'green' };
  if (score10 >= 8) return { label: 'Giỏi', tone: 'green' };
  if (score10 >= 6.5) return { label: 'Khá', tone: 'sky' };
  if (score10 >= 5) return { label: 'Trung bình', tone: 'amber' };
  return { label: 'Yếu', tone: 'red' };
}

// Màu nhạt hơn/đậm hơn từ mã #RRGGBB (dùng cho ảnh bìa khóa học)
export function shade(hex = '#4f46e5', amount = -0.35) {
  const n = Number.parseInt(hex.replace('#', ''), 16);
  const f = (c) => Math.round(Math.min(255, Math.max(0, amount < 0 ? c * (1 + amount) : c + (255 - c) * amount)));
  const r = f(n >> 16);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

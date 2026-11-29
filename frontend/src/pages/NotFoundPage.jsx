import { ArrowLeft, Compass, House } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../components/layout/common';
import { Button } from '../components/ui';
import { useTitle } from '../hooks';

export default function NotFoundPage() {
  useTitle('Không tìm thấy trang');
  const navigate = useNavigate();
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 text-center">
      <div className="absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
      <div className="absolute left-1/4 top-1/4 -z-10 size-80 rounded-full bg-brand-400/20 blur-3xl animate-blob" />
      <div className="absolute bottom-1/4 right-1/4 -z-10 size-72 rounded-full bg-fuchsia-400/20 blur-3xl animate-blob [animation-delay:-7s]" />
      <Logo className="mb-12" />
      <p className="text-[9rem] font-black leading-none tracking-tighter text-gradient sm:text-[12rem]">404</p>
      <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Ôi! Lớp học này không tồn tại</h1>
      <p className="mt-3 max-w-md text-slate-500 dark:text-slate-400">Trang bạn tìm có thể đã bị xóa, đổi địa chỉ hoặc chưa từng được tạo.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button variant="outline" icon={ArrowLeft} onClick={() => navigate(-1)}>Quay lại</Button>
        <Button to="/" icon={House}>Trang chủ</Button>
        <Button to="/courses" variant="soft" icon={Compass}>Khám phá khóa học</Button>
      </div>
    </div>
  );
}

// Khai báo route theo vai trò; các trang được tách gói (lazy) để tải nhanh hơn
import { lazy, Suspense, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Route, Routes } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import CommandPalette from './components/layout/CommandPalette';
import { DashboardRedirect, GuestOnly, RequireAuth, SmartLayout } from './components/layout/guards';
import PublicLayout from './components/layout/PublicLayout';
import Toaster from './components/Toaster';
import { PageLoader } from './components/ui';
import { fetchMe } from './store/authSlice';
import { fetchCategories } from './store/courseSlice';

const HomePage = lazy(() => import('./pages/HomePage'));
const CatalogPage = lazy(() => import('./pages/CatalogPage'));
const CourseDetailPage = lazy(() => import('./pages/CourseDetailPage'));
const AuthLayout = lazy(() => import('./pages/auth/AuthLayout'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const StudentDashboard = lazy(() => import('./pages/student/StudentDashboard'));
const LearnPage = lazy(() => import('./pages/student/LearnPage'));
const AssignmentPage = lazy(() => import('./pages/student/AssignmentPage'));
const GradesPage = lazy(() => import('./pages/student/GradesPage'));
const CertificatePage = lazy(() => import('./pages/student/CertificatePage'));

const TeacherDashboard = lazy(() => import('./pages/teacher/TeacherDashboard'));
const CourseFormPage = lazy(() => import('./pages/teacher/CourseFormPage'));
const ManageCoursePage = lazy(() => import('./pages/teacher/ManageCoursePage'));
const GradingPage = lazy(() => import('./pages/teacher/GradingPage'));

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const UsersPage = lazy(() => import('./pages/admin/UsersPage'));
const AdminCoursesPage = lazy(() => import('./pages/admin/AdminCoursesPage'));
const CategoriesPage = lazy(() => import('./pages/admin/CategoriesPage'));

export default function App() {
  const dispatch = useDispatch();
  const theme = useSelector((s) => s.ui.theme);
  const { token, user } = useSelector((s) => s.auth);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Có token trong localStorage -> lấy lại thông tin người dùng
  useEffect(() => {
    if (token && !user) dispatch(fetchMe());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  return (
    <>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
          </Route>

          <Route element={<SmartLayout />}>
            <Route path="courses" element={<CatalogPage />} />
            <Route path="courses/:id" element={<CourseDetailPage />} />
          </Route>

          <Route element={<GuestOnly><AuthLayout /></GuestOnly>}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>

          <Route element={<RequireAuth><AppShell /></RequireAuth>}>
            <Route path="dashboard" element={<DashboardRedirect />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="student" element={<RequireAuth roles={['student']} />}>
              <Route index element={<StudentDashboard />} />
              <Route path="grades" element={<GradesPage />} />
              <Route path="assignments/:id" element={<AssignmentPage />} />
            </Route>
            <Route path="teacher" element={<RequireAuth roles={['teacher']} />}>
              <Route index element={<TeacherDashboard />} />
              <Route path="courses/new" element={<CourseFormPage />} />
              <Route path="courses/:id/edit" element={<CourseFormPage />} />
              <Route path="courses/:id" element={<ManageCoursePage />} />
              <Route path="assignments/:id" element={<GradingPage />} />
            </Route>
            <Route path="admin" element={<RequireAuth roles={['admin']} />}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="courses" element={<AdminCoursesPage />} />
              <Route path="categories" element={<CategoriesPage />} />
            </Route>
          </Route>

          {/* Không gian học tập toàn màn hình và giấy chứng nhận */}
          <Route path="student/courses/:id/learn" element={<RequireAuth roles={['student']}><LearnPage /></RequireAuth>} />
          <Route path="student/certificates/:courseId" element={<RequireAuth roles={['student']}><CertificatePage /></RequireAuth>} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
      <Toaster />
      <CommandPalette />
    </>
  );
}

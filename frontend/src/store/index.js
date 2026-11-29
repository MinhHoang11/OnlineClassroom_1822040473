// Redux store: quản lý state tập trung cho toàn ứng dụng
import { configureStore } from '@reduxjs/toolkit';
import { configureClient } from '../api/client';
import authReducer, { logout } from './authSlice';
import courseReducer from './courseSlice';
import enrollmentReducer, { resetEnrollments } from './enrollmentSlice';
import uiReducer, { toast } from './uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    courses: courseReducer,
    enrollments: enrollmentReducer,
    ui: uiReducer,
  },
});

// Đồng bộ token và giao diện sáng/tối xuống localStorage
let lastToken = store.getState().auth.token;
let lastTheme = store.getState().ui.theme;
store.subscribe(() => {
  const { auth, ui } = store.getState();
  try {
    if (auth.token !== lastToken) {
      lastToken = auth.token;
      if (auth.token) localStorage.setItem('token', auth.token);
      else localStorage.removeItem('token');
    }
    if (ui.theme !== lastTheme) {
      lastTheme = ui.theme;
      localStorage.setItem('theme', ui.theme);
    }
  } catch {
    // trình duyệt chặn localStorage: vẫn chạy được, chỉ không nhớ phiên
  }
});

// Phiên hết hạn hoặc tài khoản bị khóa -> đăng xuất và báo cho người dùng
let notified = false;
configureClient({
  tokenGetter: () => store.getState().auth.token,
  authErrorHandler: (reason, message) => {
    if (!store.getState().auth.token) return;
    store.dispatch(logout());
    store.dispatch(resetEnrollments());
    if (!notified) {
      notified = true;
      setTimeout(() => (notified = false), 3000);
      store.dispatch(toast.error(message || 'Phiên đăng nhập đã hết hạn', reason === 'locked' ? 'Tài khoản bị khóa' : 'Vui lòng đăng nhập lại'));
    }
  },
});

// State giao diện dùng chung: thông báo (toast), chế độ sáng/tối, bảng lệnh Ctrl+K, menu di động
import { createSlice, nanoid } from '@reduxjs/toolkit';

function readTheme() {
  try {
    return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

const uiSlice = createSlice({
  name: 'ui',
  initialState: { toasts: [], theme: readTheme(), paletteOpen: false, sidebarOpen: false },
  reducers: {
    addToast: {
      reducer(state, { payload }) {
        state.toasts.push(payload);
        if (state.toasts.length > 4) state.toasts.shift();
      },
      prepare({ type = 'success', title, message, duration = 3800 }) {
        return { payload: { id: nanoid(), type, title, message, duration } };
      },
    },
    removeToast(state, { payload }) {
      state.toasts = state.toasts.filter((t) => t.id !== payload);
    },
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
    setPaletteOpen(state, { payload }) {
      state.paletteOpen = payload;
    },
    setSidebarOpen(state, { payload }) {
      state.sidebarOpen = payload;
    },
  },
});

export const { addToast, removeToast, toggleTheme, setPaletteOpen, setSidebarOpen } = uiSlice.actions;

export const toast = {
  success: (message, title) => addToast({ type: 'success', message, title }),
  error: (message, title = 'Có lỗi xảy ra') => addToast({ type: 'error', message, title, duration: 5000 }),
  info: (message, title) => addToast({ type: 'info', message, title }),
  celebrate: (message, title) => addToast({ type: 'celebrate', message, title, duration: 6000 }),
};

export default uiSlice.reducer;

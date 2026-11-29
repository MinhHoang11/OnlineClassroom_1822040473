// Axios client: tự gắn JWT vào header, xử lý phiên hết hạn / tài khoản bị khóa
import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || '/api';

const client = axios.create({ baseURL: API_URL, timeout: 30000 });

let readToken = () => localStorage.getItem('token');
let onAuthError = () => {};

// store/index.js gọi hàm này để client đọc token từ Redux và báo lỗi xác thực về store
export function configureClient({ tokenGetter, authErrorHandler }) {
  if (tokenGetter) readToken = tokenGetter;
  if (authErrorHandler) onAuthError = authErrorHandler;
}

client.interceptors.request.use((config) => {
  const token = readToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (res) => res,
  async (error) => {
    // Lỗi khi tải tệp (responseType: blob) -> đọc lại nội dung JSON để lấy thông báo
    const data = error.response?.data;
    if (data instanceof Blob && data.type.includes('json')) {
      try {
        error.response.data = JSON.parse(await data.text());
      } catch {
        // giữ nguyên
      }
    }
    const status = error.response?.status;
    const body = error.response?.data;
    if (status === 401 && readToken()) onAuthError('expired', body?.message);
    if (status === 403 && body?.code === 'ACCOUNT_LOCKED') onAuthError('locked', body.message);
    return Promise.reject(error);
  },
);

export function getErrorMessage(err, fallback = 'Đã có lỗi xảy ra, vui lòng thử lại') {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.code === 'ERR_NETWORK') return 'Không kết nối được máy chủ. Hãy kiểm tra backend đã chạy chưa.';
  if (err?.code === 'ECONNABORTED') return 'Máy chủ phản hồi quá lâu, vui lòng thử lại';
  return err?.message || fallback;
}

export const getFieldErrors = (err) => err?.response?.data?.errors || {};

export default client;

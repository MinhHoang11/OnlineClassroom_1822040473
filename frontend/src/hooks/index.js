import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getErrorMessage } from '../api/client';
import { APP_NAME } from '../utils/constants';
import { toast } from '../store/uiSlice';

// Gọi API khi component hiển thị / khi deps thay đổi; bỏ qua kết quả cũ nếu có yêu cầu mới hơn
export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: undefined, loading: true, error: null });
  const reqId = useRef(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fnRef = useCallback(fn, deps);

  const run = useCallback(
    async ({ silent = false } = {}) => {
      const id = ++reqId.current;
      if (!silent) setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const data = await fnRef();
        if (id === reqId.current) setState({ data, loading: false, error: null });
        return data;
      } catch (error) {
        if (id === reqId.current) setState((s) => ({ data: silent ? s.data : undefined, loading: false, error }));
        return undefined;
      }
    },
    [fnRef],
  );

  useEffect(() => {
    run();
  }, [run]);

  const setData = useCallback((updater) => {
    setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater }));
  }, []);

  return { ...state, reload: run, setData };
}

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_NAME}` : `${APP_NAME} · Lớp học trực tuyến`;
  }, [title]);
}

export function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export const useAuth = () => useSelector((s) => s.auth);

// Chạy một thao tác API: hiện toast thành công/thất bại, trả về kết quả (hoặc undefined nếu lỗi)
export function useAction() {
  const dispatch = useDispatch();
  const [pending, setPending] = useState(false);
  const run = useCallback(
    async (fn, { success, error } = {}) => {
      setPending(true);
      try {
        const res = await fn();
        const message = typeof success === 'function' ? success(res) : success ?? res?.message;
        if (message) dispatch(toast.success(message));
        return res ?? true;
      } catch (err) {
        dispatch(toast.error(getErrorMessage(err), error));
        return undefined;
      } finally {
        setPending(false);
      }
    },
    [dispatch],
  );
  return [run, pending];
}

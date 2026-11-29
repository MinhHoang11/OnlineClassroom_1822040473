// Khóa học sinh viên đã ghi danh (dùng ở thanh bên, bảng điều khiển, trang chi tiết)
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { courseApi, enrollmentApi } from '../api';
import { getErrorMessage } from '../api/client';

export const fetchMyEnrollments = createAsyncThunk('enrollments/fetchMine', async () => (await enrollmentApi.mine()).data);

export const enrollCourse = createAsyncThunk('enrollments/enroll', async (courseId, { dispatch, rejectWithValue }) => {
  try {
    const res = await courseApi.enroll(courseId);
    dispatch(fetchMyEnrollments());
    return res;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const unenrollCourse = createAsyncThunk('enrollments/unenroll', async (courseId, { rejectWithValue }) => {
  try {
    const res = await courseApi.unenroll(courseId);
    return { courseId, message: res.message };
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

const enrollmentSlice = createSlice({
  name: 'enrollments',
  initialState: { items: [], status: 'idle', loaded: false },
  reducers: {
    // Cập nhật tiến độ ngay khi sinh viên đánh dấu hoàn thành bài học
    updateEnrollmentProgress(state, { payload }) {
      const e = state.items.find((x) => x._id === payload._id);
      if (e) Object.assign(e, { progress: payload.progress, status: payload.status, completedLessons: payload.completedLessons });
    },
    resetEnrollments() {
      return { items: [], status: 'idle', loaded: false };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyEnrollments.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchMyEnrollments.fulfilled, (state, { payload }) => {
        state.items = payload;
        state.status = 'idle';
        state.loaded = true;
      })
      .addCase(fetchMyEnrollments.rejected, (state) => {
        state.status = 'failed';
        state.loaded = true;
      })
      .addCase(unenrollCourse.fulfilled, (state, { payload }) => {
        state.items = state.items.filter((e) => e.course?._id !== payload.courseId);
      });
  },
});

export const { updateEnrollmentProgress, resetEnrollments } = enrollmentSlice.actions;
export default enrollmentSlice.reducer;

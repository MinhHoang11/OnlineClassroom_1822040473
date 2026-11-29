// Danh mục, danh sách khóa học công khai và khóa học giảng viên đang dạy
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { categoryApi, courseApi } from '../api';
import { getErrorMessage } from '../api/client';

export const fetchCategories = createAsyncThunk('courses/fetchCategories', async () => (await categoryApi.list()).data);

export const fetchCatalog = createAsyncThunk('courses/fetchCatalog', async (params, { rejectWithValue }) => {
  try {
    return await courseApi.list(params);
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const fetchTeaching = createAsyncThunk('courses/fetchTeaching', async () => (await courseApi.teaching()).data);

const courseSlice = createSlice({
  name: 'courses',
  initialState: {
    categories: [],
    categoriesLoaded: false,
    catalog: { items: [], pagination: null, status: 'idle', error: null },
    teaching: { items: [], status: 'idle' },
  },
  reducers: {
    // Cập nhật một khóa học trong danh sách sau khi ghi danh
    patchCatalogCourse(state, { payload }) {
      const course = state.catalog.items.find((c) => c._id === payload._id);
      if (course) Object.assign(course, payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.fulfilled, (state, { payload }) => {
        state.categories = payload;
        state.categoriesLoaded = true;
      })
      .addCase(fetchCatalog.pending, (state) => {
        state.catalog.status = 'loading';
        state.catalog.error = null;
      })
      .addCase(fetchCatalog.fulfilled, (state, { payload }) => {
        state.catalog = { items: payload.data, pagination: payload.pagination, status: 'idle', error: null };
      })
      .addCase(fetchCatalog.rejected, (state, { payload }) => {
        state.catalog.status = 'failed';
        state.catalog.error = payload;
      })
      .addCase(fetchTeaching.pending, (state) => {
        state.teaching.status = 'loading';
      })
      .addCase(fetchTeaching.fulfilled, (state, { payload }) => {
        state.teaching = { items: payload, status: 'idle' };
      })
      .addCase(fetchTeaching.rejected, (state) => {
        state.teaching.status = 'failed';
      });
  },
});

export const { patchCatalogCourse } = courseSlice.actions;
export default courseSlice.reducer;

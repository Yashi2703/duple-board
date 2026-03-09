import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../api/axiosInstance';

export const fetchTasks = createAsyncThunk(
  'tasks/fetchAll',
  async ({ projectId, params = {} }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(`/projects/${projectId}/tasks`, { params });
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch tasks');
    }
  }
);

export const fetchTask = createAsyncThunk(
  'tasks/fetchOne',
  async ({ projectId, taskId }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(`/projects/${projectId}/tasks/${taskId}`);
      return data.data.task;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch task');
    }
  }
);

export const createTask = createAsyncThunk(
  'tasks/create',
  async ({ projectId, taskData }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post(`/projects/${projectId}/tasks`, taskData);
      return data.data.task;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create task');
    }
  }
);

export const updateTask = createAsyncThunk(
  'tasks/update',
  async ({ projectId, taskId, updates }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.put(`/projects/${projectId}/tasks/${taskId}`, updates);
      return data.data.task;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update task');
    }
  }
);

export const updateTaskStatus = createAsyncThunk(
  'tasks/updateStatus',
  async ({ projectId, taskId, status, position }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.patch(
        `/projects/${projectId}/tasks/${taskId}/status`,
        { status, position }
      );
      return data.data.task;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update status');
    }
  }
);

export const assignTask = createAsyncThunk(
  'tasks/assign',
  async ({ projectId, taskId, assignee }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.patch(
        `/projects/${projectId}/tasks/${taskId}/assign`,
        { assignee }
      );
      return data.data.task;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to assign task');
    }
  }
);

export const deleteTask = createAsyncThunk(
  'tasks/delete',
  async ({ projectId, taskId }, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/projects/${projectId}/tasks/${taskId}`);
      return taskId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete task');
    }
  }
);

export const reorderTasks = createAsyncThunk(
  'tasks/reorder',
  async ({ projectId, tasks }, { rejectWithValue }) => {
    try {
      await axiosInstance.patch(`/projects/${projectId}/tasks/reorder`, { tasks });
      return tasks;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to reorder tasks');
    }
  }
);

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: {
    tasks: [],
    currentTask: null,
    loading: false,
    error: null,
    meta: null,
    filters: {
      status: '',
      priority: '',
      assignee: '',
      search: '',
      board: '',
    },
  },
  reducers: {
    setFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters(state) {
      state.filters = { status: '', priority: '', assignee: '', search: '', board: '' };
    },
    setCurrentTask(state, action) {
      state.currentTask = action.payload;
    },
    clearCurrentTask(state) {
      state.currentTask = null;
    },
    // Optimistic reorder for drag-and-drop
    optimisticReorder(state, action) {
      const { taskId, newStatus, newPosition } = action.payload;
      const task = state.tasks.find((t) => t._id === taskId);
      if (task) {
        task.status = newStatus;
        task.position = newPosition;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;
        state.tasks = action.payload.data;
        state.meta = action.payload.meta;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchTask.fulfilled, (state, action) => {
        state.currentTask = action.payload;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.tasks.push(action.payload);
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const idx = state.tasks.findIndex((t) => t._id === action.payload._id);
        if (idx !== -1) state.tasks[idx] = action.payload;
        if (state.currentTask?._id === action.payload._id) {
          state.currentTask = action.payload;
        }
      })
      .addCase(updateTaskStatus.fulfilled, (state, action) => {
        const idx = state.tasks.findIndex((t) => t._id === action.payload._id);
        if (idx !== -1) state.tasks[idx] = action.payload;
        if (state.currentTask?._id === action.payload._id) {
          state.currentTask = action.payload;
        }
      })
      .addCase(assignTask.fulfilled, (state, action) => {
        const idx = state.tasks.findIndex((t) => t._id === action.payload._id);
        if (idx !== -1) state.tasks[idx] = action.payload;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter((t) => t._id !== action.payload);
        if (state.currentTask?._id === action.payload) {
          state.currentTask = null;
        }
      });
  },
});

export const { setFilters, clearFilters, setCurrentTask, clearCurrentTask, optimisticReorder } =
  tasksSlice.actions;
export default tasksSlice.reducer;

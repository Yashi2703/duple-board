import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../api/axiosInstance';

export const fetchBoards = createAsyncThunk(
  'boards/fetchAll',
  async (projectId, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.get(`/projects/${projectId}/boards`);
      return data.data.boards;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch boards');
    }
  }
);

export const createBoard = createAsyncThunk(
  'boards/create',
  async ({ projectId, boardData }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post(`/projects/${projectId}/boards`, boardData);
      return data.data.board;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create board');
    }
  }
);

export const updateBoard = createAsyncThunk(
  'boards/update',
  async ({ projectId, boardId, updates }, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.put(`/projects/${projectId}/boards/${boardId}`, updates);
      return data.data.board;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update board');
    }
  }
);

export const deleteBoard = createAsyncThunk(
  'boards/delete',
  async ({ projectId, boardId }, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/projects/${projectId}/boards/${boardId}`);
      return boardId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete board');
    }
  }
);

const boardsSlice = createSlice({
  name: 'boards',
  initialState: {
    boards: [],
    currentBoard: null,
    loading: false,
    error: null,
  },
  reducers: {
    setCurrentBoard(state, action) {
      state.currentBoard = action.payload;
    },
    clearBoards(state) {
      state.boards = [];
      state.currentBoard = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBoards.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBoards.fulfilled, (state, action) => {
        state.loading = false;
        state.boards = action.payload;
      })
      .addCase(fetchBoards.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createBoard.fulfilled, (state, action) => {
        state.boards.push(action.payload);
      })
      .addCase(updateBoard.fulfilled, (state, action) => {
        const idx = state.boards.findIndex((b) => b._id === action.payload._id);
        if (idx !== -1) state.boards[idx] = action.payload;
      })
      .addCase(deleteBoard.fulfilled, (state, action) => {
        state.boards = state.boards.filter((b) => b._id !== action.payload);
      });
  },
});

export const { setCurrentBoard, clearBoards } = boardsSlice.actions;
export default boardsSlice.reducer;

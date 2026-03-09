import { configureStore } from '@reduxjs/toolkit';
import authReducer from './features/authSlice';
import projectsReducer from './features/projectsSlice';
import boardsReducer from './features/boardsSlice';
import tasksReducer from './features/tasksSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    projects: projectsReducer,
    boards: boardsReducer,
    tasks: tasksReducer,
  },
  devTools: import.meta.env.DEV,
});

export default store;

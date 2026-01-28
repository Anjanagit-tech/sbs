import { configureStore } from '@reduxjs/toolkit';
import authReducer from './features/auth/authSlice';
import { authListenerMiddleware } from './features/auth/authListeners';

export const store = configureStore({
    reducer: {
        auth: authReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().prepend(authListenerMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

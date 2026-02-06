import { configureStore } from '@reduxjs/toolkit';
import authReducer from './features/auth/authSlice';
import userReducer from './features/user/userSlice';
import clientReducer from './features/client/clientSlice';
import { authListenerMiddleware } from './features/auth/authListeners';
import { userListenerMiddleware } from './features/user/userListeners';
import { clientListenerMiddleware } from './features/client/clientListeners';

import projectReducer from './features/project/projectSlice';
import { projectListenerMiddleware } from './features/project/projectListeners';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        user: userReducer,
        client: clientReducer,
        project: projectReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware()
            .prepend(authListenerMiddleware.middleware)
            .prepend(userListenerMiddleware.middleware)
            .prepend(clientListenerMiddleware.middleware)
            .prepend(projectListenerMiddleware.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

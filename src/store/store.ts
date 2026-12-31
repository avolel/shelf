import { combineReducers, configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import authReducer, { signedIn, signedOut } from '../features/auth/authSlice';
import { apiSlice } from '../services/api';

const TOKEN_KEY = 'shelf.token';

const rootReducer = combineReducers({
  auth: authReducer,
  [apiSlice.reducerPath]: apiSlice.reducer,
});

const listeners = createListenerMiddleware();

listeners.startListening({
  actionCreator: signedIn,
  effect: (action) => {
    localStorage.setItem(TOKEN_KEY, action.payload);
  },
});

listeners.startListening({
  actionCreator: signedOut,
  effect: (_action, { dispatch }) => {
    localStorage.removeItem(TOKEN_KEY);
    dispatch(apiSlice.util.resetApiState());
  },
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(listeners.middleware).concat(apiSlice.middleware),
});

const savedToken = localStorage.getItem(TOKEN_KEY);
if (savedToken) store.dispatch(signedIn(savedToken));

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;
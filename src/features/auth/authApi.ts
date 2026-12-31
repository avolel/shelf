import { apiSlice } from '../../services/api';

export const authApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({
    signIn: build.mutation<{ token: string }, { userName: string; password: string }>({
      query: (body) => ({ url: '/sessions', method: 'POST', body }),
    }),
    signOut: build.mutation<boolean, void>({
      query: () => ({ url: '/sessions/current', method: 'DELETE' }),
    }),
  }),
});

export const { useSignInMutation, useSignOutMutation } = authApi;
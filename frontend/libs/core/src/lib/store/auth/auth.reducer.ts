import { createReducer, on } from '@ngrx/store';
import { AuthActions } from './auth.actions';
import { AuthState, initialAuthState } from './auth.state';

export const authReducer = createReducer(
  initialAuthState,
  on(AuthActions.login, (state) => ({ ...state, loading: true })),
  on(AuthActions.loginSuccess, (state, { token, userId, email, roles }) => ({
    ...state,
    token,
    userId,
    email,
    roles,
    isAuthenticated: true,
    loading: false,
  })),
  on(AuthActions.loginFailure, (state) => ({
    ...state,
    loading: false,
  })),
  on(AuthActions.logoutSuccess, () => initialAuthState),
  on(AuthActions.tokenRefreshSuccess, (state, { token }) => ({
    ...state,
    token,
  })),
);

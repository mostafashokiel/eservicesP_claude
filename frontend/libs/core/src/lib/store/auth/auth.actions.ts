import { createActionGroup, emptyProps, props } from '@ngrx/store';

export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    'Login': emptyProps(),
    'Login Success': props<{ token: string; userId: string; email: string; roles: string[] }>(),
    'Login Failure': props<{ error: string }>(),
    'Logout': emptyProps(),
    'Logout Success': emptyProps(),
    'Token Refresh': emptyProps(),
    'Token Refresh Success': props<{ token: string }>(),
  },
});

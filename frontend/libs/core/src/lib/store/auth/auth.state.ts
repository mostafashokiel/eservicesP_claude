export interface AuthState {
  token: string | null;
  userId: string | null;
  email: string | null;
  roles: string[];
  isAuthenticated: boolean;
  loading: boolean;
}

export const initialAuthState: AuthState = {
  token: null,
  userId: null,
  email: null,
  roles: [],
  isAuthenticated: false,
  loading: false,
};

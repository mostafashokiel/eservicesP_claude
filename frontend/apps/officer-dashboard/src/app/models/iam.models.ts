export interface UserProfile {
  id: string;
  keycloakId: string;
  email: string;
  displayName: string;
  phone: string | null;
  status: UserStatus;
  roles: Role[];
  createdAt: string;
  updatedAt: string;
}

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface Role {
  id: string;
  roleName: string;
  description: string;
  permissions: Permission[];
  createdAt: string;
}

export interface Permission {
  id: string;
  resource: string;
  action: string;
  description: string;
}

export interface CreateUserRequest {
  email: string;
  displayName: string;
  phone?: string;
}

export interface AuthorizeResponse {
  allowed: boolean;
  userId: string;
  resource: string;
  action: string;
  matchedPermissions: string[];
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

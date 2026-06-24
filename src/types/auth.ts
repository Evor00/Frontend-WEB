export type Role = 'CUSTOMER' | 'ADMIN';

export interface AuthUser {
  id: number;
  nombre: string;
  email: string;
  role: Role;
}

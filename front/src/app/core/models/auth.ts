import { PersonName } from './employee';
import { UserRole } from './employee';

export interface AuthUser extends PersonName {
  id: number;
  email: string;
  role: UserRole;
  employeeId: number;
}

export interface LoginResponse { accessToken: string; user: AuthUser }

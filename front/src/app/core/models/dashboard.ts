import { AttendanceRecord } from './attendance';
import { LeaveBalance, LeaveType } from './leave';
import { PersonName } from './employee';
import { Payslip } from './payroll';

export interface HrDashboard {
  role: 'HR';
  date: string;
  isWorkDay: boolean;
  employees: { total: number; active: number; inactive: number };
  departments: number;
  today: { present: number; late: number; onLeave: number; absent: number };
  pendingLeaves: number;
  byDepartment: { id: number; nameAr: string; nameEn: string; count: number }[];
  payroll: { year: number; month: number; totalNet: number; count: number } | null;
  pendingRequests: { id: number; type: LeaveType; startDate: string; endDate: string; days: number; employee: PersonName & { id: number } }[];
}

export interface EmployeeDashboard {
  role: 'Employee';
  date: string;
  isWorkDay: boolean;
  today: AttendanceRecord | null;
  leaveBalance: LeaveBalance;
  pendingLeaves: number;
  latestPayslip: Payslip | null;
}

export type Dashboard = HrDashboard | EmployeeDashboard;

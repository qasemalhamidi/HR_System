import { PersonName } from './employee';

export interface Payslip {
  id: number;
  employeeId: number;
  month: number;
  year: number;
  baseSalary: number;
  allowances: number;
  socialSecurity: number;
  leaveDeduction: number;
  otherDeductions: number;
  netSalary: number;
  employee?: PersonName & { id: number; empNumber: string };
}

export interface PayrollPage { items: Payslip[]; total: number; page: number; pageSize: number; totalNet: number }
export interface GenerateResult { month: number; year: number; created: number; skipped: number }

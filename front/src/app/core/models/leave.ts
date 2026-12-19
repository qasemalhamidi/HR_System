import { PersonName } from './employee';

export type LeaveType = 'Annual' | 'Sick' | 'Unpaid' | 'Other';
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface Leave {
  id: number;
  employeeId: number;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string | null;
  status: LeaveStatus;
  reviewNote: string | null;
  reviewedAt: string | null;
  employee?: PersonName & { id: number; empNumber: string };
}

export interface CreateLeaveDto { type: LeaveType; startDate: string; endDate: string; reason?: string }
export interface LeaveBalance { year: number; entitlement: number; used: number; pending: number; remaining: number }

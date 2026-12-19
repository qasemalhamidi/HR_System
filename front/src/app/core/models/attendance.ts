import { Lookup } from './lookup';
import { PersonName } from './employee';

export type AttendanceStatus = 'Present' | 'Late';
export type DayStatus = AttendanceStatus | 'Absent' | 'OnLeave' | 'Weekend' | 'Upcoming';

export interface AttendanceRecord {
  id: number;
  employeeId: number;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: AttendanceStatus;
}

export interface TodayAttendance { date: string; isWorkDay: boolean; record: AttendanceRecord | null }
export interface MyAttendance { items: AttendanceRecord[]; summary: { present: number; late: number } }

export interface AttendanceRow extends PersonName {
  employeeId: number;
  empNumber: string;
  department: Lookup;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: DayStatus;
}

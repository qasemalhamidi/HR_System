import { Attendance } from './attendance.entity';
import { Department } from './department.entity';
import { Employee } from './employee.entity';
import { JobTitle } from './job-title.entity';
import { Leave } from './leave.entity';
import { Payslip } from './payslip.entity';
import { User } from './user.entity';

export const ENTITIES = [Department, JobTitle, Employee, User, Attendance, Leave, Payslip];

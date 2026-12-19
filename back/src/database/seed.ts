import * as bcrypt from 'bcryptjs';
import ds from './data-source';
import { AttendanceStatus, EmployeeStatus, LeaveStatus, LeaveType, Role } from '../common/enums';
import { countWorkDays, isWorkDay, nowInTz } from '../common/dates';
import { Attendance } from './entities/attendance.entity';
import { Department } from './entities/department.entity';
import { Employee } from './entities/employee.entity';
import { JobTitle } from './entities/job-title.entity';
import { Leave } from './entities/leave.entity';
import { User } from './entities/user.entity';

const HR_PASSWORD = 'Hr@12345';
const EMP_PASSWORD = 'Emp@12345';

const departments = [
  { nameAr: 'تقنية المعلومات', nameEn: 'IT' },
  { nameAr: 'الموارد البشرية', nameEn: 'HR' },
  { nameAr: 'المالية', nameEn: 'Finance' },
  { nameAr: 'المبيعات', nameEn: 'Sales' },
];
const jobTitles = [
  { nameAr: 'مطور برمجيات', nameEn: 'Software Developer' },
  { nameAr: 'مدير موارد بشرية', nameEn: 'HR Manager' },
  { nameAr: 'محاسب', nameEn: 'Accountant' },
  { nameAr: 'مسؤول مبيعات', nameEn: 'Sales Representative' },
  { nameAr: 'مدير تقنية المعلومات', nameEn: 'IT Manager' },
];
// [fAr, lAr, fEn, lEn, deptId, jobTitleId, hireDate, salary, status]
const people: [string, string, string, string, number, number, string, number, EmployeeStatus][] = [
  ['أحمد', 'محمد', 'Ahmad', 'Mohammad', 1, 1, '2022-01-15', 1200, EmployeeStatus.Active],
  ['سارة', 'علي', 'Sara', 'Ali', 2, 2, '2021-05-10', 1500, EmployeeStatus.Active],
  ['محمد', 'خالد', 'Mohammad', 'Khaled', 3, 3, '2023-03-20', 1000, EmployeeStatus.Active],
  ['ليلى', 'حسن', 'Layla', 'Hassan', 4, 4, '2022-08-01', 1100, EmployeeStatus.Inactive],
  ['عمر', 'إبراهيم', 'Omar', 'Ibrahim', 1, 5, '2020-11-12', 1800, EmployeeStatus.Active],
  ['نور', 'أحمد', 'Noor', 'Ahmad', 2, 2, '2023-06-05', 950, EmployeeStatus.Active],
  ['خالد', 'يوسف', 'Khaled', 'Yousef', 3, 3, '2021-09-18', 1300, EmployeeStatus.Inactive],
  ['مريم', 'سعيد', 'Mariam', 'Saeed', 4, 4, '2024-02-11', 1050, EmployeeStatus.Active],
  ['يوسف', 'سمير', 'Yousef', 'Samir', 1, 1, '2022-12-01', 1400, EmployeeStatus.Active],
  ['ريم', 'محمود', 'Reem', 'Mahmoud', 2, 2, '2020-04-25', 1600, EmployeeStatus.Inactive],
  ['طارق', 'عبدالله', 'Tareq', 'Abdullah', 3, 3, '2023-01-09', 1150, EmployeeStatus.Active],
  ['دانا', 'فارس', 'Dana', 'Fares', 4, 4, '2024-07-14', 1250, EmployeeStatus.Active],
];

const addDays = (d: string, n: number) => {
  const x = new Date(`${d}T00:00:00Z`);
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
};
/** Local (Amman, UTC+3) wall-clock time -> Date */
const at = (date: string, h: number, m: number) => new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10), h - 3, m));

async function main() {
  await ds.initialize();
  await ds.runMigrations();

  if (await ds.getRepository(Employee).count()) {
    console.log('Database already seeded — nothing to do.');
    return ds.destroy();
  }

  await ds.transaction(async (m) => {
    await m.save(Department, departments.map((d) => m.create(Department, d)));
    await m.save(JobTitle, jobTitles.map((j) => m.create(JobTitle, j)));

    const hrHash = await bcrypt.hash(HR_PASSWORD, 10);
    const empHash = await bcrypt.hash(EMP_PASSWORD, 10);
    for (const [i, p] of people.entries()) {
      const email = `${p[2]}.${p[3]}@company.com`.toLowerCase();
      const emp = await m.save(Employee, m.create(Employee, {
        empNumber: `EMP-${String(i + 1).padStart(3, '0')}`,
        fNameAr: p[0], lNameAr: p[1], fNameEn: p[2], lNameEn: p[3], email,
        phone: `079${String(i + 1).repeat(7).slice(0, 7)}`,
        deptId: p[4], jobTitleId: p[5], hireDate: p[6], salary: p[7], status: p[8],
      }));
      const isHr = emp.empNumber === 'EMP-002'; // Sara Ali — HR Manager
      await m.save(User, m.create(User, { email, passwordHash: isHr ? hrHash : empHash, role: isHr ? Role.HR : Role.Employee, employeeId: emp.id }));
    }

    // ---- demo data: last 3 weeks of attendance + a few leave requests ----
    const today = nowInTz().date;
    const active = await m.find(Employee, { where: { status: EmployeeStatus.Active } });
    const rows: Attendance[] = [];
    for (let back = 1; back <= 21; back++) {
      const date = addDays(today, -back);
      if (!isWorkDay(date)) continue;
      for (const e of active) {
        if ((e.id * 7 + back * 3) % 11 === 0) continue; // occasional absence
        const late = (e.id + back) % 6 === 0;
        rows.push(m.create(Attendance, {
          employeeId: e.id, date, checkIn: late ? at(date, 9, 20 + (e.id % 30)) : at(date, 8, 40 + (e.id % 18)),
          checkOut: at(date, 17, e.id % 40), status: late ? AttendanceStatus.Late : AttendanceStatus.Present,
        }));
      }
    }
    await m.save(Attendance, rows);

    const lv = (employeeId: number, type: LeaveType, s: string, e: string, status: LeaveStatus, reason: string) =>
      m.create(Leave, { employeeId, type, startDate: s, endDate: e, days: countWorkDays(s, e), status, reason, reviewedAt: status === LeaveStatus.Pending ? null : new Date() });
    await m.save(Leave, [
      lv(1, LeaveType.Annual, addDays(today, -30), addDays(today, -26), LeaveStatus.Approved, 'Family trip'),
      lv(3, LeaveType.Annual, addDays(today, 10), addDays(today, 14), LeaveStatus.Pending, 'Vacation'),
      lv(6, LeaveType.Sick, addDays(today, 1), addDays(today, 2), LeaveStatus.Pending, 'Medical appointment'),
      lv(9, LeaveType.Other, addDays(today, -12), addDays(today, -12), LeaveStatus.Rejected, 'Personal errand'),
    ]);
  });

  console.log('Seed complete.');
  console.log(`  HR login:       sara.ali@company.com / ${HR_PASSWORD}`);
  console.log(`  Employee login: ahmad.mohammad@company.com / ${EMP_PASSWORD}`);
  await ds.destroy();
}

main().catch((e) => { console.error(e); process.exit(1); });

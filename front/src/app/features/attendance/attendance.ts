import { DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal, TemplateRef, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { AttendanceRow } from '../../core/models/attendance';
import { Department } from '../../core/models/department';
import { AttendanceService } from '../../core/services/attendance-service';
import { AuthService } from '../../core/services/auth';
import { DepartmentService } from '../../core/services/department-service';
import { LanguageService } from '../../core/services/language';
import { DataTable } from '../../shared/components/data-table/data-table';
import { TableColumn } from '../../shared/models/table-column';
import { LookupNamePipe, PersonNamePipe } from '../../shared/pipes/names';
import { MyAttendance } from './my-attendance/my-attendance';

@Component({
  selector: 'app-attendance',
  imports: [TranslatePipe, DataTable, MyAttendance, FormsModule, DatePipe, PersonNamePipe, LookupNamePipe],
  templateUrl: './attendance.html',
  styleUrl: './attendance.css',
})
export class Attendance {
  private api = inject(AttendanceService);
  private departmentService = inject(DepartmentService);
  private destroyRef = inject(DestroyRef);
  isHr = inject(AuthService).isHr;
  lang = inject(LanguageService).currentLanguage;

  nameTpl = viewChild.required<TemplateRef<any>>('nameTpl');
  timeTpl = viewChild.required<TemplateRef<any>>('timeTpl');
  statusTpl = viewChild.required<TemplateRef<any>>('statusTpl');

  tab = signal<'team' | 'mine'>('team');
  rows = signal<AttendanceRow[]>([]);
  departments = signal<Department[]>([]);
  loading = signal(false);
  total = signal(0);
  page = signal(1);
  readonly pageSize = 10;

  date = signal(new Date().toISOString().slice(0, 10));
  deptId = signal<number | undefined>(undefined);
  search = signal('');
  private search$ = new Subject<string>();

  columns = computed<TableColumn[]>(() => [
    { key: 'empNumber', headerKey: 'EMPLOYEES.NUMBER' },
    { key: 'name', headerKey: 'EMPLOYEES.NAME', cellTemplate: this.nameTpl() },
    { key: 'in', headerKey: 'ATTENDANCE.CHECK_IN', cellTemplate: this.timeTpl() },
    { key: 'status', headerKey: 'EMPLOYEES.STATUS', cellTemplate: this.statusTpl() },
  ]);

  constructor() {
    if (this.isHr()) {
      this.departmentService.getAll().subscribe((d) => this.departments.set(d));
      this.search$.pipe(debounceTime(350), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
        .subscribe((v) => { this.search.set(v); this.page.set(1); this.load(); });
      this.load();
    }
  }

  load(): void {
    this.loading.set(true);
    this.api.list({ page: this.page(), pageSize: this.pageSize, date: this.date(), deptId: this.deptId(), search: this.search() || undefined })
      .subscribe({
        next: (r) => { this.rows.set(r.items); this.total.set(r.total); this.loading.set(false); },
        error: () => this.loading.set(false),
      });
  }

  onDate(v: string): void { if (v) { this.date.set(v); this.page.set(1); this.load(); } }
  onDept(v: string): void { this.deptId.set(v ? Number(v) : undefined); this.page.set(1); this.load(); }
  onSearch(v: string): void { this.search$.next(v); }
  onPage(p: number): void { this.page.set(p); this.load(); }

  badge(status: string): string {
    return ({ Present: 'text-bg-success', Late: 'text-bg-warning', OnLeave: 'text-bg-info', Absent: 'text-bg-danger' } as Record<string, string>)[status] ?? 'text-bg-secondary';
  }
}

import { Component, computed, DestroyRef, inject, signal, TemplateRef, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { Department } from '../../core/models/department';
import { CreateEmployeeDto, Employee, EmployeeStatus, UpdateEmployeeDto } from '../../core/models/employee';
import { JobTitle } from '../../core/models/job-title';
import { AuthService } from '../../core/services/auth';
import { Confirm } from '../../core/services/confirm';
import { DepartmentService } from '../../core/services/department-service';
import { EmployeeService } from '../../core/services/employee-service';
import { JobTitleService } from '../../core/services/job-title-service';
import { LanguageService } from '../../core/services/language';
import { Toast } from '../../core/services/toast';
import { DataTable } from '../../shared/components/data-table/data-table';
import { Modal } from '../../shared/components/modal/modal';
import { TableColumn } from '../../shared/models/table-column';
import { LookupNamePipe, PersonNamePipe } from '../../shared/pipes/names';

@Component({
  selector: 'app-employees',
  imports: [DataTable, TranslatePipe, ReactiveFormsModule, Modal, PersonNamePipe, LookupNamePipe],
  templateUrl: './employees.html',
  styleUrl: './employees.css',
})
export class Employees {
  private employeeService = inject(EmployeeService);
  private departmentService = inject(DepartmentService);
  private jobTitleService = inject(JobTitleService);
  private languageService = inject(LanguageService);
  private confirm = inject(Confirm);
  private toast = inject(Toast);
  private translate = inject(TranslateService);
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private destroyRef = inject(DestroyRef);

  lang = this.languageService.currentLanguage;
  myEmployeeId = computed(() => this.auth.user()?.employeeId);

  nameTpl = viewChild.required<TemplateRef<any>>('nameTpl');
  deptTpl = viewChild.required<TemplateRef<any>>('deptTpl');
  statusTpl = viewChild.required<TemplateRef<any>>('statusTpl');
  actionsTplRef = viewChild.required<TemplateRef<any>>('actionsTpl');

  employees = signal<Employee[]>([]);
  departments = signal<Department[]>([]);
  jobTitles = signal<JobTitle[]>([]);
  loading = signal(false);
  saving = signal(false);
  total = signal(0);
  page = signal(1);
  readonly pageSize = 8;

  search = signal('');
  deptFilter = signal<number | undefined>(undefined);
  statusFilter = signal<EmployeeStatus | undefined>(undefined);
  private searchInput$ = new Subject<string>();

  /** null = form closed, 'new' = create, Employee = edit */
  editing = signal<Employee | 'new' | null>(null);
  isNew = computed(() => this.editing() === 'new');

  columns = computed<TableColumn[]>(() => [
    { key: 'empNumber', headerKey: 'EMPLOYEES.NUMBER' },
    { key: 'name', headerKey: 'EMPLOYEES.NAME', cellTemplate: this.nameTpl() },
    { key: 'dept', headerKey: 'EMPLOYEES.DEPARTMENT', cellTemplate: this.deptTpl() },
    { key: 'email', headerKey: 'EMPLOYEES.EMAIL' },
    { key: 'status', headerKey: 'EMPLOYEES.STATUS', cellTemplate: this.statusTpl() },
  ]);

  form = this.fb.nonNullable.group({
    fNameAr: ['', [Validators.required, Validators.minLength(2)]],
    lNameAr: ['', [Validators.required, Validators.minLength(2)]],
    fNameEn: ['', [Validators.required, Validators.minLength(2)]],
    lNameEn: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,20}$/)]],
    deptId: [0, [Validators.required, Validators.min(1)]],
    jobTitleId: [0, [Validators.required, Validators.min(1)]],
    hireDate: ['', Validators.required],
    salary: [0, [Validators.required, Validators.min(0)]],
    status: ['Active' as EmployeeStatus, Validators.required],
    role: ['Employee' as 'HR' | 'Employee', Validators.required],
    password: [''],
  });

  constructor() {
    this.departmentService.getAll().subscribe((d) => this.departments.set(d));
    this.jobTitleService.getAll().subscribe((j) => this.jobTitles.set(j));
    this.searchInput$.pipe(debounceTime(350), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => { this.search.set(value); this.page.set(1); this.load(); });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.employeeService.getAll({
      page: this.page(), pageSize: this.pageSize,
      search: this.search() || undefined, deptId: this.deptFilter(), status: this.statusFilter(),
    }).subscribe({
      next: (result) => {
        this.employees.set(result.items);
        this.total.set(result.total);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSearch(value: string): void { this.searchInput$.next(value); }
  onDeptFilter(value: string): void { this.deptFilter.set(value ? Number(value) : undefined); this.page.set(1); this.load(); }
  onStatusFilter(value: string): void { this.statusFilter.set((value || undefined) as EmployeeStatus | undefined); this.page.set(1); this.load(); }
  onPageChange(page: number): void { this.page.set(page); this.load(); }

  // ---------- form ----------
  openCreate(): void {
    this.form.reset({ fNameAr: '', lNameAr: '', fNameEn: '', lNameEn: '', email: '', phone: '', deptId: 0, jobTitleId: 0,
      hireDate: new Date().toISOString().slice(0, 10), salary: 0, status: 'Active', role: 'Employee', password: '' });
    this.form.controls.password.setValidators([Validators.required, Validators.minLength(8)]);
    this.form.controls.password.updateValueAndValidity();
    this.editing.set('new');
  }

  openEdit(e: Employee): void {
    this.form.reset({ ...e, role: e.role ?? 'Employee', password: '' });
    this.form.controls.password.setValidators([Validators.minLength(8)]); // optional on edit
    this.form.controls.password.updateValueAndValidity();
    this.editing.set(e);
  }

  closeForm(): void { this.editing.set(null); }

  invalid(name: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[name];
    return c.touched && c.invalid;
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const raw = this.form.getRawValue();
    const target = this.editing();
    this.saving.set(true);

    const done = (msgKey: string) => {
      this.saving.set(false);
      this.closeForm();
      this.toast.success(this.translate.instant(msgKey));
      this.load();
    };

    if (target === 'new') {
      const dto: CreateEmployeeDto = { ...raw, deptId: Number(raw.deptId), jobTitleId: Number(raw.jobTitleId), salary: Number(raw.salary) };
      this.employeeService.create(dto).subscribe({ next: () => done('EMPLOYEES.CREATED'), error: () => this.saving.set(false) });
    } else if (target) {
      const { password, ...rest } = raw;
      const dto: UpdateEmployeeDto = { ...rest, deptId: Number(rest.deptId), jobTitleId: Number(rest.jobTitleId), salary: Number(rest.salary) };
      if (password) dto.password = password;
      this.employeeService.update(target.id, dto).subscribe({ next: () => done('EMPLOYEES.UPDATED'), error: () => this.saving.set(false) });
    }
  }

  async remove(e: Employee): Promise<void> {
    const name = this.lang() === 'ar' ? `${e.fNameAr} ${e.lNameAr}` : `${e.fNameEn} ${e.lNameEn}`;
    if (!(await this.confirm.ask({ messageKey: 'EMPLOYEES.CONFIRM_DELETE', params: { name } }))) return;
    this.employeeService.delete(e.id).subscribe(() => {
      this.toast.success(this.translate.instant('EMPLOYEES.DELETED'));
      if (this.employees().length === 1 && this.page() > 1) this.page.update((p) => p - 1);
      this.load();
    });
  }
}

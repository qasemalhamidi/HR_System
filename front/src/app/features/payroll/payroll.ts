import { DecimalPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal, TemplateRef, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { Payslip } from '../../core/models/payroll';
import { Confirm } from '../../core/services/confirm';
import { LanguageService } from '../../core/services/language';
import { PayrollService } from '../../core/services/payroll-service';
import { Toast } from '../../core/services/toast';
import { DataTable } from '../../shared/components/data-table/data-table';
import { Modal } from '../../shared/components/modal/modal';
import { TableColumn } from '../../shared/models/table-column';
import { PersonNamePipe } from '../../shared/pipes/names';

@Component({
  selector: 'app-payroll',
  imports: [TranslatePipe, DataTable, FormsModule, DecimalPipe, Modal, PersonNamePipe],
  templateUrl: './payroll.html',
  styleUrl: './payroll.css',
})
export class Payroll {
  private api = inject(PayrollService);
  private toast = inject(Toast);
  private confirm = inject(Confirm);
  private translate = inject(TranslateService);
  private destroyRef = inject(DestroyRef);
  lang = inject(LanguageService).currentLanguage;

  nameTpl = viewChild.required<TemplateRef<any>>('nameTpl');
  moneyTpl = viewChild.required<TemplateRef<any>>('moneyTpl');
  netTpl = viewChild.required<TemplateRef<any>>('netTpl');
  actionsTplRef = viewChild.required<TemplateRef<any>>('actionsTpl');

  readonly months = Array.from({ length: 12 }, (_, i) => i + 1);
  readonly years = (() => { const y = new Date().getFullYear(); return [y - 2, y - 1, y, y + 0].filter((v, i, a) => a.indexOf(v) === i); })();

  month = signal(new Date().getMonth() + 1);
  year = signal(new Date().getFullYear());
  search = signal('');
  private search$ = new Subject<string>();

  rows = signal<Payslip[]>([]);
  totalNet = signal(0);
  total = signal(0);
  page = signal(1);
  readonly pageSize = 8;
  loading = signal(false);
  generating = signal(false);

  editing = signal<Payslip | null>(null);
  allowances = signal(0);
  otherDeductions = signal(0);
  saving = signal(false);
  preview = computed(() => {
    const p = this.editing();
    if (!p) return 0;
    return Math.max(0, p.baseSalary + this.allowances() - p.socialSecurity - p.leaveDeduction - this.otherDeductions());
  });

  columns = computed<TableColumn[]>(() => [
    { key: 'name', headerKey: 'EMPLOYEES.NAME', cellTemplate: this.nameTpl() },
    { key: 'baseSalary', headerKey: 'PAYROLL.BASE', cellTemplate: this.moneyTpl() },
    { key: 'allowances', headerKey: 'PAYROLL.ALLOWANCES', cellTemplate: this.moneyTpl() },
    { key: 'socialSecurity', headerKey: 'PAYROLL.SOCIAL_SECURITY', cellTemplate: this.moneyTpl() },
    { key: 'leaveDeduction', headerKey: 'PAYROLL.LEAVE_DEDUCTION', cellTemplate: this.moneyTpl() },
    { key: 'otherDeductions', headerKey: 'PAYROLL.OTHER_DEDUCTIONS', cellTemplate: this.moneyTpl() },
    { key: 'netSalary', headerKey: 'PAYROLL.NET', cellTemplate: this.netTpl() },
  ]);

  constructor() {
    this.search$.pipe(debounceTime(350), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => { this.search.set(v); this.page.set(1); this.load(); });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.list({ month: this.month(), year: this.year(), page: this.page(), pageSize: this.pageSize, search: this.search() || undefined }).subscribe({
      next: (r) => { this.rows.set(r.items); this.total.set(r.total); this.totalNet.set(r.totalNet); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  onPeriod(): void { this.page.set(1); this.load(); }
  onSearch(v: string): void { this.search$.next(v); }
  onPage(p: number): void { this.page.set(p); this.load(); }

  async generate(): Promise<void> {
    const ok = await this.confirm.ask({
      messageKey: 'PAYROLL.CONFIRM_GENERATE', params: { month: this.month(), year: this.year() },
      confirmKey: 'PAYROLL.GENERATE', danger: false,
    });
    if (!ok) return;
    this.generating.set(true);
    this.api.generate(this.month(), this.year()).subscribe({
      next: (r) => {
        this.generating.set(false);
        this.toast.success(this.translate.instant('PAYROLL.GENERATED', { created: r.created, skipped: r.skipped }));
        this.page.set(1);
        this.load();
      },
      error: () => this.generating.set(false),
    });
  }

  openEdit(p: Payslip): void {
    this.allowances.set(p.allowances);
    this.otherDeductions.set(p.otherDeductions);
    this.editing.set(p);
  }

  save(): void {
    const p = this.editing();
    if (!p) return;
    this.saving.set(true);
    this.api.update(p.id, { allowances: Number(this.allowances()) || 0, otherDeductions: Number(this.otherDeductions()) || 0 }).subscribe({
      next: () => {
        this.saving.set(false);
        this.editing.set(null);
        this.toast.success(this.translate.instant('PAYROLL.UPDATED'));
        this.load();
      },
      error: () => this.saving.set(false),
    });
  }
}

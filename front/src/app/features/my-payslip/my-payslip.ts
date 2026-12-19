import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { Employee } from '../../core/models/employee';
import { Payslip } from '../../core/models/payroll';
import { EmployeeService } from '../../core/services/employee-service';
import { LanguageService } from '../../core/services/language';
import { PayrollService } from '../../core/services/payroll-service';
import { LookupNamePipe, PersonNamePipe } from '../../shared/pipes/names';

@Component({
  selector: 'app-my-payslip',
  imports: [TranslatePipe, FormsModule, DecimalPipe, PersonNamePipe, LookupNamePipe],
  templateUrl: './my-payslip.html',
  styleUrl: './my-payslip.css',
})
export class MyPayslip {
  private payroll = inject(PayrollService);
  private employees = inject(EmployeeService);
  lang = inject(LanguageService).currentLanguage;

  payslips = signal<Payslip[]>([]);
  selectedId = signal<number | null>(null);
  me = signal<Employee | null>(null);
  loading = signal(true);

  selected = computed(() => this.payslips().find((p) => p.id === this.selectedId()) ?? null);

  constructor() {
    this.employees.getMe().subscribe((e) => this.me.set(e));
    this.payroll.my().subscribe({
      next: (r) => {
        this.payslips.set(r.items);
        this.selectedId.set(r.items[0]?.id ?? null);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  print(): void { window.print(); }
}

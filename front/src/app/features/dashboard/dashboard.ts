import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { Dashboard as DashboardData, EmployeeDashboard, HrDashboard } from '../../core/models/dashboard';
import { DashboardService } from '../../core/services/dashboard-service';
import { LanguageService } from '../../core/services/language';
import { TodayCard } from '../../shared/components/today-card/today-card';
import { LookupNamePipe, PersonNamePipe } from '../../shared/pipes/names';

@Component({
  selector: 'app-dashboard',
  imports: [TranslatePipe, RouterLink, TodayCard, DecimalPipe, PersonNamePipe, LookupNamePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private api = inject(DashboardService);
  lang = inject(LanguageService).currentLanguage;

  data = signal<DashboardData | null>(null);
  loading = signal(true);

  hr = computed(() => { const d = this.data(); return d?.role === 'HR' ? (d as HrDashboard) : null; });
  emp = computed(() => { const d = this.data(); return d?.role === 'Employee' ? (d as EmployeeDashboard) : null; });

  maxDept = computed(() => Math.max(1, ...(this.hr()?.byDepartment.map((d) => d.count) ?? [1])));

  constructor() { this.load(); }

  load(): void {
    this.loading.set(true);
    this.api.get().subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}

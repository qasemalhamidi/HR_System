import { Component, computed, inject, signal, TemplateRef, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Leave, LeaveStatus } from '../../core/models/leave';
import { AuthService } from '../../core/services/auth';
import { LanguageService } from '../../core/services/language';
import { LeaveService } from '../../core/services/leave-service';
import { Toast } from '../../core/services/toast';
import { DataTable } from '../../shared/components/data-table/data-table';
import { Modal } from '../../shared/components/modal/modal';
import { TableColumn } from '../../shared/models/table-column';
import { PersonNamePipe } from '../../shared/pipes/names';
import { MyLeaves } from './my-leaves/my-leaves';

@Component({
  selector: 'app-leaves',
  imports: [TranslatePipe, DataTable, MyLeaves, FormsModule, Modal, PersonNamePipe],
  templateUrl: './leaves.html',
  styleUrl: './leaves.css',
})
export class Leaves {
  private api = inject(LeaveService);
  private toast = inject(Toast);
  private translate = inject(TranslateService);
  isHr = inject(AuthService).isHr;
  lang = inject(LanguageService).currentLanguage;

  nameTpl = viewChild.required<TemplateRef<any>>('nameTpl');
  periodTpl = viewChild.required<TemplateRef<any>>('periodTpl');
  statusTpl = viewChild.required<TemplateRef<any>>('statusTpl');
  actionsTplRef = viewChild.required<TemplateRef<any>>('actionsTpl');

  tab = signal<'requests' | 'mine'>('requests');
  statusFilter = signal<LeaveStatus | ''>('Pending');
  rows = signal<Leave[]>([]);
  loading = signal(false);
  total = signal(0);
  page = signal(1);
  readonly pageSize = 8;

  reviewing = signal<{ leave: Leave; status: 'Approved' | 'Rejected' } | null>(null);
  note = signal('');
  saving = signal(false);

  columns = computed<TableColumn[]>(() => [
    { key: 'name', headerKey: 'EMPLOYEES.NAME', cellTemplate: this.nameTpl() },
    { key: 'period', headerKey: 'LEAVES.PERIOD', cellTemplate: this.periodTpl() },
    { key: 'status', headerKey: 'EMPLOYEES.STATUS', cellTemplate: this.statusTpl() },
  ]);

  constructor() { if (this.isHr()) this.load(); }

  load(): void {
    this.loading.set(true);
    this.api.all({ page: this.page(), pageSize: this.pageSize, status: this.statusFilter() || undefined }).subscribe({
      next: (r) => { this.rows.set(r.items); this.total.set(r.total); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  onStatus(v: string): void { this.statusFilter.set(v as LeaveStatus | ''); this.page.set(1); this.load(); }
  onPage(p: number): void { this.page.set(p); this.load(); }

  startReview(leave: Leave, status: 'Approved' | 'Rejected'): void { this.note.set(''); this.reviewing.set({ leave, status }); }

  confirmReview(): void {
    const r = this.reviewing();
    if (!r) return;
    this.saving.set(true);
    this.api.review(r.leave.id, r.status, this.note().trim()).subscribe({
      next: () => {
        this.saving.set(false);
        this.reviewing.set(null);
        this.toast.success(this.translate.instant(r.status === 'Approved' ? 'LEAVES.APPROVED_MSG' : 'LEAVES.REJECTED_MSG'));
        this.load();
      },
      error: () => this.saving.set(false),
    });
  }

  badge(s: string): string {
    return ({ Pending: 'text-bg-warning', Approved: 'text-bg-success', Rejected: 'text-bg-danger' } as Record<string, string>)[s] ?? 'text-bg-secondary';
  }
}

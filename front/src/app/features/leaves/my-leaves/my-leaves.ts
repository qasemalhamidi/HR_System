import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Leave, LeaveBalance, LeaveType } from '../../../core/models/leave';
import { Confirm } from '../../../core/services/confirm';
import { LeaveService } from '../../../core/services/leave-service';
import { Toast } from '../../../core/services/toast';
import { Modal } from '../../../shared/components/modal/modal';

@Component({
  selector: 'app-my-leaves',
  imports: [TranslatePipe, ReactiveFormsModule, Modal],
  templateUrl: './my-leaves.html',
})
export class MyLeaves {
  private api = inject(LeaveService);
  private toast = inject(Toast);
  private confirm = inject(Confirm);
  private translate = inject(TranslateService);
  private fb = inject(FormBuilder);

  readonly types: LeaveType[] = ['Annual', 'Sick', 'Unpaid', 'Other'];
  balance = signal<LeaveBalance | null>(null);
  leaves = signal<Leave[]>([]);
  total = signal(0);
  page = signal(1);
  readonly pageSize = 8;
  totalPages = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize)));
  loading = signal(false);
  saving = signal(false);
  showForm = signal(false);

  form = this.fb.nonNullable.group({
    type: ['Annual' as LeaveType, Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required],
    reason: [''],
  });

  constructor() { this.reload(); }

  reload(): void {
    this.api.balance().subscribe((b) => this.balance.set(b));
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.my(this.page(), this.pageSize).subscribe({
      next: (r) => { this.leaves.set(r.items); this.total.set(r.total); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  goTo(p: number): void { if (p >= 1 && p <= this.totalPages()) { this.page.set(p); this.load(); } }

  openForm(): void {
    const today = new Date().toISOString().slice(0, 10);
    this.form.reset({ type: 'Annual', startDate: today, endDate: today, reason: '' });
    this.showForm.set(true);
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { reason, ...rest } = this.form.getRawValue();
    this.saving.set(true);
    this.api.create({ ...rest, reason: reason || undefined }).subscribe({
      next: () => {
        this.saving.set(false);
        this.showForm.set(false);
        this.toast.success(this.translate.instant('LEAVES.REQUESTED'));
        this.page.set(1);
        this.reload();
      },
      error: () => this.saving.set(false),
    });
  }

  async cancel(l: Leave): Promise<void> {
    if (!(await this.confirm.ask({ messageKey: 'LEAVES.CONFIRM_CANCEL', confirmKey: 'LEAVES.CANCEL_REQUEST' }))) return;
    this.api.cancel(l.id).subscribe(() => {
      this.toast.success(this.translate.instant('LEAVES.CANCELLED'));
      this.reload();
    });
  }

  badge(s: string): string {
    return ({ Pending: 'text-bg-warning', Approved: 'text-bg-success', Rejected: 'text-bg-danger' } as Record<string, string>)[s] ?? 'text-bg-secondary';
  }
}

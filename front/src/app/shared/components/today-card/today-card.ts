import { DatePipe } from '@angular/common';
import { Component, inject, output, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { TodayAttendance } from '../../../core/models/attendance';
import { AttendanceService } from '../../../core/services/attendance-service';
import { Toast } from '../../../core/services/toast';
import { TranslateService } from '@ngx-translate/core';

/** Check-in / check-out card for the logged-in employee. */
@Component({
  selector: 'app-today-card',
  imports: [DatePipe, TranslatePipe],
  templateUrl: './today-card.html',
  styleUrl: './today-card.css',
})
export class TodayCard {
  private api = inject(AttendanceService);
  private toast = inject(Toast);
  private translate = inject(TranslateService);

  changed = output<void>();
  today = signal<TodayAttendance | null>(null);
  busy = signal(false);

  constructor() { this.load(); }

  load(): void {
    this.api.today().subscribe((t) => this.today.set(t));
  }

  checkIn(): void { this.run(this.api.checkIn(), 'ATTENDANCE.CHECKED_IN'); }
  checkOut(): void { this.run(this.api.checkOut(), 'ATTENDANCE.CHECKED_OUT'); }

  private run(call: ReturnType<AttendanceService['checkIn']>, successKey: string): void {
    this.busy.set(true);
    call.subscribe({
      next: () => {
        this.busy.set(false);
        this.toast.success(this.translate.instant(successKey));
        this.load();
        this.changed.emit();
      },
      error: () => this.busy.set(false),
    });
  }
}

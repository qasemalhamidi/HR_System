import { DatePipe } from '@angular/common';
import { Component, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { MyAttendance as MyAttendanceData } from '../../../core/models/attendance';
import { AttendanceService } from '../../../core/services/attendance-service';
import { TodayCard } from '../../../shared/components/today-card/today-card';

@Component({
  selector: 'app-my-attendance',
  imports: [TodayCard, TranslatePipe, DatePipe, FormsModule],
  templateUrl: './my-attendance.html',
})
export class MyAttendance {
  private api = inject(AttendanceService);

  month = signal(new Date().toISOString().slice(0, 7)); // YYYY-MM
  data = signal<MyAttendanceData | null>(null);
  loading = signal(false);

  constructor() { this.load(); }

  load(): void {
    const [year, month] = this.month().split('-').map(Number);
    if (!year || !month) return;
    this.loading.set(true);
    this.api.my(month, year).subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  onMonth(value: string): void { this.month.set(value); this.load(); }

  hours(checkIn: string | null, checkOut: string | null): string {
    if (!checkIn || !checkOut) return '—';
    const mins = Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 60000);
    return `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`;
  }
}

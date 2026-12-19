import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Employee } from '../../core/models/employee';
import { AuthService } from '../../core/services/auth';
import { EmployeeService } from '../../core/services/employee-service';
import { LanguageService } from '../../core/services/language';
import { Toast } from '../../core/services/toast';
import { LookupNamePipe, PersonNamePipe } from '../../shared/pipes/names';

const matchPasswords = (g: AbstractControl): ValidationErrors | null =>
  g.get('newPassword')?.value === g.get('confirm')?.value ? null : { mismatch: true };

@Component({
  selector: 'app-my-profile',
  imports: [TranslatePipe, ReactiveFormsModule, DecimalPipe, PersonNamePipe, LookupNamePipe],
  templateUrl: './my-profile.html',
  styleUrl: './my-profile.css',
})
export class MyProfile {
  private employees = inject(EmployeeService);
  private auth = inject(AuthService);
  private toast = inject(Toast);
  private translate = inject(TranslateService);
  private fb = inject(FormBuilder);
  lang = inject(LanguageService).currentLanguage;

  me = signal<Employee | null>(null);
  saving = signal(false);

  form = this.fb.nonNullable.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirm: ['', Validators.required],
  }, { validators: matchPasswords });

  constructor() { this.employees.getMe().subscribe((e) => this.me.set(e)); }

  changePassword(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { currentPassword, newPassword } = this.form.getRawValue();
    this.saving.set(true);
    this.auth.changePassword(currentPassword, newPassword).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.reset();
        this.toast.success(this.translate.instant('PROFILE.PASSWORD_CHANGED'));
      },
      error: () => this.saving.set(false),
    });
  }
}

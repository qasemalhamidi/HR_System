import { Component, computed, inject, signal, TemplateRef, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Department } from '../../core/models/department';
import { Confirm } from '../../core/services/confirm';
import { DepartmentService } from '../../core/services/department-service';
import { LanguageService } from '../../core/services/language';
import { Toast } from '../../core/services/toast';
import { DataTable } from '../../shared/components/data-table/data-table';
import { Modal } from '../../shared/components/modal/modal';
import { TableColumn } from '../../shared/models/table-column';

@Component({
  selector: 'app-departments',
  imports: [DataTable, TranslatePipe, ReactiveFormsModule, Modal],
  templateUrl: './departments.html',
  styleUrl: './departments.css',
})
export class Departments {
  private api = inject(DepartmentService);
  private confirm = inject(Confirm);
  private toast = inject(Toast);
  private translate = inject(TranslateService);
  private fb = inject(FormBuilder);
  lang = inject(LanguageService).currentLanguage;

  countTpl = viewChild.required<TemplateRef<any>>('countTpl');
  actionsTplRef = viewChild.required<TemplateRef<any>>('actionsTpl');

  departments = signal<Department[]>([]);
  loading = signal(false);
  saving = signal(false);
  editing = signal<Department | 'new' | null>(null);
  isNew = computed(() => this.editing() === 'new');

  columns = computed<TableColumn[]>(() => [
    { key: 'id', headerKey: 'DEPARTMENTS.ID' },
    { key: 'nameAr', headerKey: 'DEPARTMENTS.NAME_AR' },
    { key: 'nameEn', headerKey: 'DEPARTMENTS.NAME_EN' },
    { key: 'employeesCount', headerKey: 'DEPARTMENTS.EMPLOYEES_COUNT', cellTemplate: this.countTpl() },
  ]);

  form = this.fb.nonNullable.group({
    nameAr: ['', [Validators.required, Validators.minLength(2)]],
    nameEn: ['', [Validators.required, Validators.minLength(2)]],
  });

  constructor() { this.load(); }

  load(): void {
    this.loading.set(true);
    this.api.getAll().subscribe({
      next: (d) => { this.departments.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void { this.form.reset(); this.editing.set('new'); }
  openEdit(d: Department): void { this.form.reset({ nameAr: d.nameAr, nameEn: d.nameEn }); this.editing.set(d); }
  closeForm(): void { this.editing.set(null); }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const target = this.editing();
    const dto = this.form.getRawValue();
    this.saving.set(true);
    const request = target === 'new' ? this.api.create(dto) : this.api.update((target as Department).id, dto);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.toast.success(this.translate.instant(target === 'new' ? 'DEPARTMENTS.CREATED' : 'DEPARTMENTS.UPDATED'));
        this.load();
      },
      error: () => this.saving.set(false),
    });
  }

  async remove(d: Department): Promise<void> {
    const name = this.lang() === 'ar' ? d.nameAr : d.nameEn;
    if (!(await this.confirm.ask({ messageKey: 'DEPARTMENTS.CONFIRM_DELETE', params: { name } }))) return;
    this.api.delete(d.id).subscribe(() => {
      this.toast.success(this.translate.instant('DEPARTMENTS.DELETED'));
      this.load();
    });
  }
}

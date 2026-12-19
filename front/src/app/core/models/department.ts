export interface Department {
  id: number;
  nameAr: string;
  nameEn: string;
  employeesCount?: number;
}

export type DepartmentDto = Pick<Department, 'nameAr' | 'nameEn'>;

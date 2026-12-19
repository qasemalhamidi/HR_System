import { Pipe, PipeTransform } from '@angular/core';

type Lang = 'ar' | 'en';

/** {fNameAr,lNameAr,fNameEn,lNameEn} → full name in the current language. Usage: row | personName: lang() */
@Pipe({ name: 'personName' })
export class PersonNamePipe implements PipeTransform {
  transform(p: { fNameAr: string; lNameAr: string; fNameEn: string; lNameEn: string } | null | undefined, lang: Lang): string {
    if (!p) return '';
    return lang === 'ar' ? `${p.fNameAr} ${p.lNameAr}` : `${p.fNameEn} ${p.lNameEn}`;
  }
}

/** {nameAr,nameEn} → name in the current language. Usage: dept | lookupName: lang() */
@Pipe({ name: 'lookupName' })
export class LookupNamePipe implements PipeTransform {
  transform(l: { nameAr: string; nameEn: string } | null | undefined, lang: Lang): string {
    if (!l) return '';
    return lang === 'ar' ? l.nameAr : l.nameEn;
  }
}

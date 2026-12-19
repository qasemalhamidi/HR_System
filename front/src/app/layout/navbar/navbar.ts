import { Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth';
import { LanguageService, Language } from '../../core/services/language';
import { LayoutService } from '../../core/services/layout';

@Component({
  selector: 'app-navbar',
  imports: [TranslatePipe],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar {
  private languageService = inject(LanguageService);
  private auth = inject(AuthService);
  private layout = inject(LayoutService);

  currentLanguage = this.languageService.currentLanguage;
  user = this.auth.user;

  displayName = computed(() => {
    const u = this.user();
    if (!u) return '';
    return this.currentLanguage() === 'ar' ? `${u.fNameAr} ${u.lNameAr}` : `${u.fNameEn} ${u.lNameEn}`;
  });

  async changeLanguage(language: Language): Promise<void> {
    await this.languageService.setLanguage(language);
  }

  logout(): void { this.auth.logout(); }
  toggleSidebar(): void { this.layout.toggleSidebar(); }
}

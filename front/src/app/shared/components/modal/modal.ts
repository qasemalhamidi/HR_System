import { Component, HostListener, input, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/** Lightweight Bootstrap-styled modal (no Bootstrap JS). Footer buttons go in [footer]. */
@Component({
  selector: 'app-modal',
  imports: [TranslatePipe],
  templateUrl: './modal.html',
  styleUrl: './modal.css',
})
export class Modal {
  titleKey = input.required<string>();
  size = input<'sm' | 'lg' | ''>('');
  closed = output<void>();

  @HostListener('document:keydown.escape')
  onEscape(): void { this.closed.emit(); }
}

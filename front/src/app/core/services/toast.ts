import { Service, signal } from '@angular/core';

export type ToastType = 'success' | 'danger' | 'info';
export interface ToastMessage { id: number; type: ToastType; text: string }

@Service()
export class Toast {
  private nextId = 1;
  readonly toasts = signal<ToastMessage[]>([]);

  show(type: ToastType, text: string, ms = 4500): void {
    const id = this.nextId++;
    this.toasts.update((list) => [...list, { id, type, text }]);
    setTimeout(() => this.dismiss(id), ms);
  }

  success(text: string): void { this.show('success', text); }
  error(text: string): void { this.show('danger', text, 6000); }
  info(text: string): void { this.show('info', text); }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}

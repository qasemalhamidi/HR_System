import { Service, signal } from '@angular/core';

export interface ConfirmOptions {
  /** Translation keys */
  titleKey?: string;
  messageKey: string;
  confirmKey?: string;
  params?: Record<string, unknown>;
  danger?: boolean;
}

@Service()
export class Confirm {
  readonly state = signal<(ConfirmOptions & { resolve: (ok: boolean) => void }) | null>(null);

  ask(options: ConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => this.state.set({ ...options, resolve }));
  }

  answer(ok: boolean): void {
    this.state()?.resolve(ok);
    this.state.set(null);
  }
}

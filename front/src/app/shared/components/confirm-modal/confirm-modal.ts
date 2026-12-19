import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Confirm } from '../../../core/services/confirm';
import { Modal } from '../modal/modal';

@Component({
  selector: 'app-confirm-modal',
  imports: [Modal, TranslatePipe],
  templateUrl: './confirm-modal.html',
  styleUrl: './confirm-modal.css',
})
export class ConfirmModal {
  confirm = inject(Confirm);
  state = this.confirm.state;
}

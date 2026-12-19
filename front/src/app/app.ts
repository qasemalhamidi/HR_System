import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConfirmModal } from './shared/components/confirm-modal/confirm-modal';
import { ToastContainer } from './shared/components/toast-container/toast-container';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastContainer, ConfirmModal],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}

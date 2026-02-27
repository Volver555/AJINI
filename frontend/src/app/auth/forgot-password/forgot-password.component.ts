import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 px-4">
      <div class="max-w-md w-full bg-white rounded-xl shadow-2xl p-8">
        <div class="text-center mb-8">
          <h2 class="text-3xl font-bold text-gray-800 mb-2">Mot de passe oublié</h2>
          <p class="text-gray-600">Entrez votre email pour recevoir un lien de réinitialisation</p>
        </div>

        <form [formGroup]="forgotForm" (ngSubmit)="onSubmit()" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              formControlName="email"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="votre@email.com"
            />
            @if (forgotForm.get('email')?.invalid && forgotForm.get('email')?.touched) {
              <p class="mt-1 text-sm text-red-600">Email invalide</p>
            }
          </div>

          <button
            type="submit"
            [disabled]="forgotForm.invalid || isLoading"
            class="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
          >
            {{ isLoading ? 'Envoi en cours...' : 'Envoyer le lien' }}
          </button>

          <div class="text-center">
            <a routerLink="/auth/login" class="text-blue-600 hover:text-blue-800 text-sm">
              Retour à la connexion
            </a>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class ForgotPasswordComponent {
  forgotForm: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
  ) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  onSubmit() {
    if (this.forgotForm.valid) {
      this.isLoading = true;
      this.authService.forgotPassword(this.forgotForm.value.email).subscribe({
        next: () => {
          this.isLoading = false;
          Swal.fire({
            icon: 'success',
            title: 'Email envoyé!',
            text: 'Si cet email existe, un lien de réinitialisation a été envoyé',
            confirmButtonColor: '#3085d6',
          });
        },
        error: () => {
          this.isLoading = false;
          Swal.fire({
            icon: 'info',
            title: 'Email envoyé!',
            text: 'Si cet email existe, un lien de réinitialisation a été envoyé',
            confirmButtonColor: '#3085d6',
          });
        },
      });
    }
  }
}

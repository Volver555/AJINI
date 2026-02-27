import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 px-4">
      <div class="max-w-md w-full bg-white rounded-xl shadow-2xl p-8">
        <div class="text-center mb-8">
          <h2 class="text-3xl font-bold text-gray-800 mb-2">Réinitialiser le mot de passe</h2>
          <p class="text-gray-600">Entrez votre nouveau mot de passe</p>
        </div>

        <form [formGroup]="resetForm" (ngSubmit)="onSubmit()" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Nouveau mot de passe</label>
            <input
              type="password"
              formControlName="password"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            @if (resetForm.get('password')?.invalid && resetForm.get('password')?.touched) {
              <p class="mt-1 text-sm text-red-600">Minimum 6 caractères</p>
            }
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Confirmer le mot de passe</label>
            <input
              type="password"
              formControlName="confirmPassword"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            @if (resetForm.get('confirmPassword')?.invalid && resetForm.get('confirmPassword')?.touched) {
              <p class="mt-1 text-sm text-red-600">Les mots de passe ne correspondent pas</p>
            }
          </div>

          <button
            type="submit"
            [disabled]="resetForm.invalid || isLoading"
            class="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
          >
            {{ isLoading ? 'Réinitialisation...' : 'Réinitialiser' }}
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
export class ResetPasswordComponent implements OnInit {
  resetForm: FormGroup;
  isLoading = false;
  token: string = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    this.resetForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.token = params['token'] || '';
      if (!this.token) {
        Swal.fire({
          icon: 'error',
          title: 'Token manquant',
          text: 'Le lien de réinitialisation est invalide',
        }).then(() => {
          this.router.navigate(['/auth/forgot-password']);
        });
      }
    });
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    if (!password || !confirmPassword) return null;
    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  onSubmit() {
    if (this.resetForm.valid && this.token) {
      this.isLoading = true;
      this.authService.resetPassword(this.token, this.resetForm.value.password).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Mot de passe réinitialisé!',
            text: 'Vous pouvez maintenant vous connecter avec votre nouveau mot de passe',
            confirmButtonColor: '#3085d6',
          }).then(() => {
            this.router.navigate(['/auth/login']);
          });
        },
        error: (error) => {
          this.isLoading = false;
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: error.error?.message || 'Le token est invalide ou expiré',
            confirmButtonColor: '#3085d6',
          });
        },
      });
    }
  }
}

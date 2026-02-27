import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 py-12 px-4">
      <div class="max-w-2xl mx-auto bg-white rounded-xl shadow-2xl p-8">
        <div class="text-center mb-8">
          <h2 class="text-3xl font-bold text-gray-800 mb-2">Inscription</h2>
          <p class="text-gray-600">Créez votre compte pour commencer</p>
        </div>

        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
              <input
                type="text"
                formControlName="nom"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
              @if (registerForm.get('nom')?.invalid && registerForm.get('nom')?.touched) {
                <p class="mt-1 text-sm text-red-600">Le nom est requis</p>
              }
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Prénom *</label>
              <input
                type="text"
                formControlName="prenom"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
              @if (registerForm.get('prenom')?.invalid && registerForm.get('prenom')?.touched) {
                <p class="mt-1 text-sm text-red-600">Le prénom est requis</p>
              }
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Sexe</label>
              <select formControlName="sexe" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                <option value="">Sélectionner</option>
                <option value="homme">Homme</option>
                <option value="femme">Femme</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Date de naissance</label>
              <input
                type="date"
                formControlName="dateNaissance"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Ville *</label>
            <input
              type="text"
              formControlName="ville"
              list="cities"
              (input)="onCityInput($event)"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Tapez pour rechercher..."
            />
            <datalist id="cities">
              @for (city of filteredCities; track city) {
                <option [value]="city.city">{{ city.city }}</option>
              }
            </datalist>
            @if (registerForm.get('ville')?.invalid && registerForm.get('ville')?.touched) {
              <p class="mt-1 text-sm text-red-600">La ville est requise</p>
            }
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Téléphone *</label>
            <input
              type="tel"
              formControlName="telephone"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="06XXXXXXXX ou 07XXXXXXXX"
            />
            @if (registerForm.get('telephone')?.invalid && registerForm.get('telephone')?.touched) {
              <p class="mt-1 text-sm text-red-600">
                Le téléphone doit commencer par 06 ou 07 et contenir 10 chiffres
              </p>
            }
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Email *</label>
            <input
              type="email"
              formControlName="email"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
            @if (registerForm.get('email')?.invalid && registerForm.get('email')?.touched) {
              <p class="mt-1 text-sm text-red-600">Email invalide</p>
            }
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Mot de passe *</label>
              <div class="relative">
                <input
                  [type]="showPassword ? 'text' : 'password'"
                  formControlName="password"
                  class="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  (click)="showPassword = !showPassword"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700"
                  tabindex="-1"
                >
                  @if (showPassword) {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>
                    </svg>
                  } @else {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                    </svg>
                  }
                </button>
              </div>
              @if (registerForm.get('password')?.invalid && registerForm.get('password')?.touched) {
                <p class="mt-1 text-sm text-red-600">Minimum 6 caractères</p>
              }
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Confirmer le mot de passe *</label>
              <div class="relative">
                <input
                  [type]="showConfirmPassword ? 'text' : 'password'"
                  formControlName="confirmPassword"
                  class="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  (click)="showConfirmPassword = !showConfirmPassword"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700"
                  tabindex="-1"
                >
                  @if (showConfirmPassword) {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>
                    </svg>
                  } @else {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                    </svg>
                  }
                </button>
              </div>
              @if (registerForm.get('confirmPassword')?.invalid && registerForm.get('confirmPassword')?.touched) {
                <p class="mt-1 text-sm text-red-600">
                  @if (registerForm.errors?.['passwordMismatch']) {
                    Les mots de passe ne correspondent pas
                  } @else {
                    Ce champ est requis
                  }
                </p>
              }
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Numéro de permis (optionnel)</label>
            <input
              type="text"
              formControlName="noPermis"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="NN/NNNNNN"
            />
            @if (registerForm.get('noPermis')?.invalid && registerForm.get('noPermis')?.touched) {
              <p class="mt-1 text-sm text-red-600">Format: NN/NNNNNN</p>
            }
          </div>

          <button
            type="submit"
            [disabled]="registerForm.invalid || isLoading"
            class="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ isLoading ? 'Inscription en cours...' : "S'inscrire" }}
          </button>

          <div class="text-center">
            <p class="text-gray-600">
              Déjà un compte?
              <a routerLink="/auth/login" class="text-blue-600 hover:text-blue-800 font-semibold">
                Se connecter
              </a>
            </p>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class RegisterComponent implements OnInit {
  registerForm: FormGroup;
  isLoading = false;
  cities: any[] = [];
  filteredCities: any[] = [];
  showPassword = false;
  showConfirmPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router,
  ) {
    this.registerForm = this.fb.group({
      nom: ['', [Validators.required]],
      prenom: ['', [Validators.required]],
      sexe: [''],
      dateNaissance: [''],
      ville: ['', [Validators.required]],
      telephone: ['', [Validators.required, this.phoneValidator]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      noPermis: ['', [this.permitValidator]],
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit() {
    this.loadCities();
  }

  loadCities() {
    this.apiService.get<any>('assets/cities.json').subscribe({
      next: (data) => {
        this.cities = data;
        this.filteredCities = data.slice(0, 100); // Show first 100 initially
      },
      error: () => {
        console.error('Failed to load cities');
      },
    });
  }

  onCityInput(event: any) {
    const value = event.target.value.toLowerCase();
    if (value) {
      this.filteredCities = this.cities.filter(city =>
        city.city.toLowerCase().includes(value)
      ).slice(0, 50);
    } else {
      this.filteredCities = this.cities.slice(0, 100);
    }
  }

  phoneValidator(control: AbstractControl): ValidationErrors | null {
    const phone = control.value;
    if (!phone) return null;
    const phoneRegex = /^(06|07)\d{8}$/;
    return phoneRegex.test(phone) ? null : { invalidPhone: true };
  }

  permitValidator(control: AbstractControl): ValidationErrors | null {
    const permit = control.value;
    if (!permit) return null; // Optional field
    const permitRegex = /^\d{2}\/\d{6,7}$/;
    return permitRegex.test(permit) ? null : { invalidPermit: true };
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    if (!password || !confirmPassword) return null;
    return password.value === confirmPassword.value ? null : { passwordMismatch: true };
  }

  onSubmit() {
    if (this.registerForm.valid) {
      this.isLoading = true;
      const formValue = { ...this.registerForm.value };
      
      // Ensure confirmPassword is always a string before sending (backend validation requirement)
      // Even though we'll delete it, we ensure it's properly formatted
      if (!formValue.confirmPassword) {
        formValue.confirmPassword = '';
      }
      
      // Convert to string to ensure backend validation passes
      formValue.confirmPassword = String(formValue.confirmPassword || '');
      
      // Only delete confirmPassword if backend doesn't need it
      // If backend requires it, keep it as empty string or the actual value
      // Based on the error, backend seems to expect it, so let's keep it
      // But ensure all fields are strings
      Object.keys(formValue).forEach(key => {
        if (formValue[key] === null || formValue[key] === undefined) {
          formValue[key] = '';
        }
      });

      this.authService.register(formValue).subscribe({
        next: () => {
          this.isLoading = false;
          Swal.fire({
            icon: 'success',
            title: 'Inscription réussie!',
            text: 'Vous pouvez maintenant vous connecter',
            confirmButtonColor: '#3085d6',
          }).then(() => {
            this.router.navigate(['/auth/login']);
          });
        },
        error: (error) => {
          this.isLoading = false;
          Swal.fire({
            icon: 'error',
            title: 'Erreur d\'inscription',
            text: error.error?.message || 'Une erreur est survenue',
            confirmButtonColor: '#3085d6',
          });
        },
      });
    }
  }
}

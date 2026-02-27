import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from './api.service';
import { Store } from '@ngrx/store';
import { loginSuccess, logout } from '../store/auth.actions';

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  nom: string;
  prenom: string;
  sexe?: string;
  dateNaissance?: string;
  ville: string;
  telephone: string;
  email: string;
  password: string;
  confirmPassword?: string; // Optional but must be string if provided
  noPermis?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(
    private apiService: ApiService,
    private store: Store,
  ) {}

  login(credentials: LoginDto): Observable<any> {
    return this.apiService.post('auth/login', credentials).pipe(
      tap((response) => {
        localStorage.setItem('access_token', response.access_token);
        localStorage.setItem('user', JSON.stringify(response.user));
        this.store.dispatch(loginSuccess({ user: response.user }));
      }),
    );
  }

  register(data: RegisterDto): Observable<any> {
    return this.apiService.post('auth/register', data);
  }

  forgotPassword(email: string): Observable<any> {
    return this.apiService.post('auth/forgot-password', { email });
  }

  resetPassword(token: string, password: string): Observable<any> {
    return this.apiService.post('auth/reset-password', { token, password });
  }

  logout(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    this.store.dispatch(logout());
  }

  getCurrentUser(): any {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('access_token');
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'admin';
  }
}


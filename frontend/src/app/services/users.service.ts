import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  constructor(private apiService: ApiService) {}

  getCurrentUser(): Observable<any> {
    return this.apiService.get('users/me');
  }

  updateProfile(formData: FormData): Observable<any> {
    return this.apiService.putFormData('users/me', formData);
  }

  updatePassword(oldPassword: string, newPassword: string): Observable<any> {
    return this.apiService.put('users/me/password', { oldPassword, newPassword });
  }
}

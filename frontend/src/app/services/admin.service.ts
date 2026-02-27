import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  constructor(private apiService: ApiService) {}

  getStatistics(): Observable<any> {
    return this.apiService.get('admin/statistics');
  }

  getAllUsers(page: number = 1, limit: number = 10, search?: string): Observable<any> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (search) params.append('search', search);
    return this.apiService.get(`admin/users?${params.toString()}`);
  }

  getAllTrips(page: number = 1, limit: number = 10): Observable<any> {
    return this.apiService.get(`admin/trips?page=${page}&limit=${limit}`);
  }

  getAllReservations(page: number = 1, limit: number = 10): Observable<any> {
    return this.apiService.get(`admin/reservations?page=${page}&limit=${limit}`);
  }

  createUser(userData: any): Observable<any> {
    return this.apiService.post('admin/users', userData);
  }

  updateUser(id: number, userData: any): Observable<any> {
    return this.apiService.put(`admin/users/${id}`, userData);
  }

  deleteUser(id: number): Observable<any> {
    return this.apiService.delete(`admin/users/${id}`);
  }

  updateReservationStatus(id: number, status: string): Observable<any> {
    return this.apiService.put(`admin/reservations/${id}/status`, { status });
  }
}


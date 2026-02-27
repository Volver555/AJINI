import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root',
})
export class ReservationsService {
  constructor(private apiService: ApiService) {}

  createReservation(tripId: number, lieuReservation?: string): Observable<any> {
    return this.apiService.post('reservations', { tripId, lieuReservation });
  }

  getMyReservations(): Observable<any[]> {
    return this.apiService.get('reservations/my-reservations');
  }

  cancelReservation(id: number): Observable<any> {
    return this.apiService.delete(`reservations/${id}`);
  }

  updateReservationStatus(id: number, status: string): Observable<any> {
    return this.apiService.post(`reservations/${id}/status`, { status });
  }
}

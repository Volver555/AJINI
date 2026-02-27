import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface CreateTripDto {
  villeDepart: string;
  villeArrive: string;
  dateDepart: string;
  heureDepart: string;
  prix: number;
  nombrePlace: number;
  stations?: string[];
}

export interface SearchTripDto {
  villeDepart?: string;
  villeArrive?: string;
  date?: string;
  passengers?: number;
}

@Injectable({
  providedIn: 'root',
})
export class TripsService {
  constructor(private apiService: ApiService) {}

  createTrip(trip: CreateTripDto): Observable<any> {
    return this.apiService.post('trips', trip);
  }

  searchTrips(search: SearchTripDto): Observable<any> {
    return this.apiService.post('trips/search', search);
  }

  getTrip(id: number): Observable<any> {
    return this.apiService.get(`trips/${id}`);
  }

  getLatestTrips(limit: number = 6): Observable<any[]> {
    return this.apiService.get(`trips/latest?limit=${limit}`);
  }

  getMyTrips(): Observable<any[]> {
    return this.apiService.get('trips/my-trips');
  }

  getRecommendations(): Observable<any[]> {
    return this.apiService.get('trips/recommendations');
  }

  getTopDestinations(): Observable<any[]> {
    return this.apiService.get('trips/top-destinations');
  }

  updateTrip(id: number, trip: Partial<CreateTripDto>): Observable<any> {
    return this.apiService.put(`trips/${id}`, trip);
  }

  deleteTrip(id: number): Observable<any> {
    return this.apiService.delete(`trips/${id}`);
  }

  getTripReservations(tripId: number): Observable<any[]> {
    return this.apiService.get(`trips/${tripId}/reservations`);
  }
}

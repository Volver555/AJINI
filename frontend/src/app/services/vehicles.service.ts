import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface Vehicle {
  id: number;
  userId: number;
  marque: string;
  modele: string;
  couleur: string;
  nombreDePlace: number;
  categories?: string;
}

@Injectable({
  providedIn: 'root',
})
export class VehiclesService {
  constructor(private apiService: ApiService) {}

  getVehicleByUserId(userId: number): Observable<Vehicle> {
    return this.apiService.get<Vehicle>(`vehicles/user/${userId}`);
  }

  createVehicle(vehicle: Partial<Vehicle>): Observable<Vehicle> {
    return this.apiService.post<Vehicle>('vehicles', vehicle);
  }

  updateVehicle(id: number, vehicle: Partial<Vehicle>): Observable<Vehicle> {
    return this.apiService.put<Vehicle>(`vehicles/${id}`, vehicle);
  }
}


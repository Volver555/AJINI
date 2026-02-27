import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root',
})
export class ReviewsService {
  constructor(private apiService: ApiService) {}

  createOrUpdateReview(tripId: number, review: { score: number; titre: string; commentaire: string }): Observable<any> {
    return this.apiService.post(`reviews/trip/${tripId}`, review);
  }

  getTripReviews(tripId: number): Observable<any[]> {
    return this.apiService.get(`reviews/trip/${tripId}`);
  }

  getMyReviews(): Observable<any[]> {
    return this.apiService.get('reviews/my-reviews');
  }
}

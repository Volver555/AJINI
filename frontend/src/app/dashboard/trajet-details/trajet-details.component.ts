import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TripsService } from '../../services/trips.service';
import { ReservationsService } from '../../services/reservations.service';
import { ReviewsService } from '../../services/reviews.service';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-trajet-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="max-w-7xl mx-auto">
      <button
        (click)="goBack()"
        class="mb-6 text-blue-600 hover:text-blue-800 flex items-center gap-2"
      >
        <i class="fas fa-arrow-left"></i>
        Retour
      </button>

      @if (trip) {
        <div class="bg-white rounded-lg shadow-lg p-8">
          <!-- Driver Info -->
          <div class="flex items-center gap-4 mb-8 pb-8 border-b">
            <img
              [src]="trip.user?.photo ? getUploadUrl(trip.user.photo) : 'assets/images/default-avatar.png'"
              alt="Driver"
              class="w-20 h-20 rounded-full object-cover"
            />
            <div>
              <h3 class="text-2xl font-bold">{{ trip.user?.nom }} {{ trip.user?.prenom }}</h3>
              <p class="text-gray-600">Conducteur</p>
              @if (trip.user?.vehicle) {
                <p class="text-sm text-gray-500">
                  {{ trip.user.vehicle.marque }} {{ trip.user.vehicle.modele }} - {{ trip.user.vehicle.couleur }}
                </p>
              }
            </div>
          </div>

          <!-- Route Info -->
          <div class="mb-8">
            <h2 class="text-3xl font-bold mb-4">
              {{ trip.villeDepart }} → {{ trip.villeArrive }}
            </h2>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-gray-600">
              <div>
                <i class="fas fa-calendar mr-2"></i>
                {{ formatDate(trip.dateDepart) }}
              </div>
              <div>
                <i class="fas fa-clock mr-2"></i>
                {{ trip.heureDepart }}
              </div>
              <div>
                <i class="fas fa-coins mr-2"></i>
                {{ trip.prix }} MAD
              </div>
              <div>
                <i class="fas fa-users mr-2"></i>
                {{ trip.nombrePlace }} place{{ trip.nombrePlace > 1 ? 's' : '' }} disponible{{ trip.nombrePlace > 1 ? 's' : '' }}
              </div>
            </div>
          </div>

          <!-- Stations -->
          @if (trip.stations && trip.stations.length > 0) {
            <div class="mb-8">
              <h3 class="text-xl font-bold mb-4">Stations</h3>
              <ul class="space-y-2">
                @for (station of trip.stations; track station.id) {
                  <li class="flex items-center gap-2">
                    <i class="fas fa-map-marker-alt text-blue-600"></i>
                    {{ station.description }}
                  </li>
                }
              </ul>
            </div>
          }

          <!-- Passengers -->
          @if (trip.reservations && trip.reservations.length > 0) {
            <div class="mb-8">
              <h3 class="text-xl font-bold mb-4">Passagers</h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                @for (reservation of trip.reservations; track reservation.id) {
                  <div class="bg-gray-50 p-4 rounded-lg">
                    <p class="font-semibold">{{ reservation.user?.nom }} {{ reservation.user?.prenom }}</p>
                    <p class="text-sm text-gray-600">{{ reservation.lieuReservation }}</p>
                  </div>
                }
              </div>
            </div>
          }

          <!-- Reserve Button -->
          @if (authService.isAuthenticated() && currentUserId !== trip.userId) {
            <div class="mb-8">
              <button
                (click)="reserveTrip()"
                [disabled]="trip.nombrePlace === 0"
                class="w-full bg-green-600 text-white py-4 rounded-lg text-xl font-bold hover:bg-green-700 transition disabled:opacity-50"
              >
                {{ trip.nombrePlace === 0 ? 'Plus de places disponibles' : 'Réserver' }}
              </button>
            </div>
          }

          <!-- Reviews -->
          <div class="border-t pt-8">
            <h3 class="text-2xl font-bold mb-6">Avis</h3>
            @if (reviews.length > 0) {
              <div class="space-y-4">
                @for (review of reviews; track review.id) {
                  <div class="bg-gray-50 p-4 rounded-lg">
                    <div class="flex justify-between items-start mb-2">
                      <div>
                        <p class="font-semibold">{{ review.user?.nom }} {{ review.user?.prenom }}</p>
                        <div class="flex items-center gap-1">
                          @for (star of [1,2,3,4,5]; track star) {
                            <i [class]="'fas fa-star ' + (star <= review.score ? 'text-yellow-400' : 'text-gray-300')"></i>
                          }
                        </div>
                      </div>
                      <p class="text-sm text-gray-500">{{ formatDate(review.avisDate) }}</p>
                    </div>
                    <h4 class="font-bold mb-1">{{ review.titre }}</h4>
                    <p class="text-gray-700">{{ review.commentaire }}</p>
                  </div>
                }
              </div>
            } @else {
              <p class="text-gray-600">Aucun avis pour le moment</p>
            }

            <!-- Leave Review -->
            @if (authService.isAuthenticated() && currentUserId !== trip.userId && hasReserved) {
              <button
                (click)="openReviewModal()"
                class="mt-6 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition"
              >
                Laisser un avis
              </button>
            }
          </div>
        </div>
      } @else {
        <div class="text-center py-16">
          <p class="text-gray-600">Chargement...</p>
        </div>
      }
    </div>
  `,
})
export class TrajetDetailsComponent implements OnInit {
  trip: any = null;
  reviews: any[] = [];
  currentUserId: number | null = null;
  hasReserved = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tripsService: TripsService,
    private reservationsService: ReservationsService,
    private reviewsService: ReviewsService,
    public authService: AuthService,
    private apiService: ApiService,
  ) {}

  ngOnInit() {
    const tripId = this.route.snapshot.paramMap.get('id');
    if (tripId) {
      this.loadTrip(+tripId);
      this.loadReviews(+tripId);
      
      const user = this.authService.getCurrentUser();
      this.currentUserId = user?.id || null;
      
      this.checkReservation(+tripId);
    }
  }

  loadTrip(id: number) {
    this.tripsService.getTrip(id).subscribe({
      next: (trip) => {
        this.trip = trip;
      },
      error: () => {
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Trajet non trouvé',
        }).then(() => {
          this.router.navigate(['/dashboard']);
        });
      },
    });
  }

  loadReviews(tripId: number) {
    this.reviewsService.getTripReviews(tripId).subscribe({
      next: (reviews) => {
        this.reviews = reviews;
      },
    });
  }

  checkReservation(tripId: number) {
    this.reservationsService.getMyReservations().subscribe({
      next: (reservations) => {
        this.hasReserved = reservations.some(r => r.trajetId === tripId);
      },
    });
  }

  reserveTrip() {
    if (!this.trip) return;

    Swal.fire({
      title: 'Réserver ce trajet?',
      text: `Réserver une place pour ${this.trip.villeDepart} → ${this.trip.villeArrive}`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Oui, réserver',
    }).then((result) => {
      if (result.isConfirmed) {
        this.reservationsService.createReservation(this.trip.id).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Réservation réussie!',
              text: 'Votre réservation a été effectuée avec succès',
            });
            this.loadTrip(this.trip.id);
          },
          error: (error) => {
            Swal.fire({
              icon: 'error',
              title: 'Erreur',
              text: error.error?.message || 'Erreur lors de la réservation',
            });
          },
        });
      }
    });
  }

  openReviewModal() {
    Swal.fire({
      title: 'Laisser un avis',
      html: `
        <div class="text-left">
          <label class="block mb-2">Note (1-5)</label>
          <input type="number" id="score" min="1" max="5" value="5" class="w-full px-4 py-2 border rounded-lg mb-4">
          <label class="block mb-2">Titre</label>
          <input type="text" id="titre" class="w-full px-4 py-2 border rounded-lg mb-4">
          <label class="block mb-2">Commentaire</label>
          <textarea id="commentaire" rows="4" class="w-full px-4 py-2 border rounded-lg"></textarea>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Envoyer',
      preConfirm: () => {
        const score = (document.getElementById('score') as HTMLInputElement).value;
        const titre = (document.getElementById('titre') as HTMLInputElement).value;
        const commentaire = (document.getElementById('commentaire') as HTMLTextAreaElement).value;
        
        if (!score || !titre || !commentaire) {
          Swal.showValidationMessage('Tous les champs sont requis');
          return false;
        }
        
        return { score: +score, titre, commentaire };
      },
    }).then((result) => {
      if (result.isConfirmed && result.value && this.trip) {
        this.reviewsService.createOrUpdateReview(this.trip.id, result.value).subscribe({
          next: () => {
            Swal.fire('Succès!', 'Votre avis a été enregistré', 'success');
            this.loadReviews(this.trip.id);
          },
          error: () => {
            Swal.fire('Erreur', 'Erreur lors de l\'enregistrement', 'error');
          },
        });
      }
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  getUploadUrl(photo: string): string {
    return `${this.apiService.uploadsUrl}/${photo}`;
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}

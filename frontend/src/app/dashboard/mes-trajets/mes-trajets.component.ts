import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { TripsService } from '../../services/trips.service';
import { ReservationsService } from '../../services/reservations.service';
import { ReviewsService } from '../../services/reviews.service';
import { UsersService } from '../../services/users.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-mes-trajets',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="max-w-7xl mx-auto">
      <h1 class="text-4xl font-bold mb-8">Mes trajets</h1>

      @if (tripsHistory.length > 0) {
        <div class="space-y-6">
          @for (trip of tripsHistory; track trip.id) {
            <div class="bg-white rounded-lg shadow-lg p-6">
              <div class="flex justify-between items-start">
                <div class="flex-1">
                  <div class="flex items-center gap-4 mb-4">
                    <span [class]="'px-3 py-1 rounded-full text-sm font-semibold ' + (trip.role === 'Conducteur' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800')">
                      {{ trip.role }}
                    </span>
                    @if (trip.statutReservation) {
                      <span class="px-3 py-1 rounded-full text-sm bg-gray-100">
                        {{ trip.statutReservation }}
                      </span>
                    }
                  </div>
                  
                  <h3 class="text-2xl font-bold mb-2">
                    {{ trip.villeDepart }} → {{ trip.villeArrive }}
                  </h3>
                  
                  <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-gray-600 mb-4">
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
                      {{ trip.nombrePlace }} place{{ trip.nombrePlace > 1 ? 's' : '' }}
                    </div>
                  </div>

                  @if (trip.stations && trip.stations.length > 0) {
                    <div class="mb-4">
                      <p class="text-sm text-gray-600 font-semibold mb-2">Stations:</p>
                      <div class="flex flex-wrap gap-2">
                        @for (station of trip.stations; track station.id) {
                          <span class="bg-gray-100 px-2 py-1 rounded text-sm">
                            {{ station.description }}
                          </span>
                        }
                      </div>
                    </div>
                  }
                </div>

                <div class="flex flex-col gap-2 ml-4">
                  <button
                    (click)="viewTrip(trip.id)"
                    class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Voir plus
                  </button>
                  
                  @if (trip.role === 'Conducteur') {
                    <button
                      (click)="editTrip(trip)"
                      class="bg-yellow-600 text-white px-6 py-2 rounded-lg hover:bg-yellow-700 transition"
                    >
                      Modifier
                    </button>
                    <button
                      (click)="deleteTrip(trip.id)"
                      class="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
                    >
                      Supprimer
                    </button>
                  } @else {
                    <button
                      (click)="cancelReservation(trip.reservationId)"
                      class="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
                    >
                      Annuler
                    </button>
                    <button
                      (click)="openReviewModal(trip)"
                      class="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition"
                    >
                      Laisser un avis
                    </button>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      } @else {
        <div class="text-center py-16">
          <p class="text-gray-600 text-xl">Aucun trajet dans votre historique</p>
        </div>
      }
    </div>
  `,
})
export class MesTrajetsComponent implements OnInit {
  tripsHistory: any[] = [];

  constructor(
    private tripsService: TripsService,
    private reservationsService: ReservationsService,
    private reviewsService: ReviewsService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.loadTripsHistory();
  }

  loadTripsHistory() {
    // Get driver trips
    this.tripsService.getMyTrips().subscribe({
      next: (trips) => {
        const driverTrips = trips.map(t => ({ ...t, role: 'Conducteur' }));
        
        // Get passenger trips
        this.reservationsService.getMyReservations().subscribe({
          next: (reservations) => {
            const passengerTrips = reservations.map(r => ({
              ...r.trip,
              role: 'Passager',
              reservationId: r.id,
              statutReservation: r.statut,
            }));

            this.tripsHistory = [...driverTrips, ...passengerTrips].sort((a, b) => {
              return new Date(b.dateDepart).getTime() - new Date(a.dateDepart).getTime();
            });
          },
        });
      },
    });
  }

  viewTrip(id: number) {
    this.router.navigate(['/dashboard/trajet', id]);
  }

  editTrip(trip: any) {
    const dateTime = trip.dateDepart && trip.heureDepart 
      ? `${trip.dateDepart}T${trip.heureDepart}` 
      : '';
    
    Swal.fire({
      title: 'Modifier le trajet',
      html: `
        <div class="text-left space-y-4">
          <div>
            <label class="block text-sm font-medium mb-2">Ville de départ</label>
            <input type="text" id="villeDepart" value="${trip.villeDepart || ''}" class="w-full px-4 py-2 border rounded-lg">
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Ville d'arrivée</label>
            <input type="text" id="villeArrive" value="${trip.villeArrive || ''}" class="w-full px-4 py-2 border rounded-lg">
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Date et heure</label>
            <input type="datetime-local" id="departureDateTime" value="${dateTime}" class="w-full px-4 py-2 border rounded-lg">
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Prix (MAD)</label>
            <input type="number" id="prix" value="${trip.prix || ''}" min="1" class="w-full px-4 py-2 border rounded-lg">
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Places disponibles (max 5)</label>
            <input type="number" id="nombrePlace" value="${trip.nombrePlace || ''}" min="0" max="5" class="w-full px-4 py-2 border rounded-lg">
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Enregistrer',
      cancelButtonText: 'Annuler',
      width: '600px',
      preConfirm: () => {
        const villeDepart = (document.getElementById('villeDepart') as HTMLInputElement).value;
        const villeArrive = (document.getElementById('villeArrive') as HTMLInputElement).value;
        const departureDateTime = (document.getElementById('departureDateTime') as HTMLInputElement).value;
        const prix = (document.getElementById('prix') as HTMLInputElement).value;
        const nombrePlace = (document.getElementById('nombrePlace') as HTMLInputElement).value;

        if (!villeDepart || !villeArrive || !departureDateTime || !prix || !nombrePlace) {
          Swal.showValidationMessage('Tous les champs sont requis');
          return false;
        }

        const [datePart, timePart] = departureDateTime.split('T');
        return {
          villeDepart,
          villeArrive,
          dateDepart: departureDateTime,
          heureDepart: timePart,
          prix: +prix,
          nombrePlace: +nombrePlace,
        };
      },
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        this.tripsService.updateTrip(trip.id, result.value).subscribe({
          next: () => {
            Swal.fire('Succès!', 'Le trajet a été modifié', 'success');
            this.loadTripsHistory();
          },
          error: (err) => {
            Swal.fire('Erreur', err.error?.message || 'Erreur lors de la modification', 'error');
          },
        });
      }
    });
  }

  deleteTrip(id: number) {
    Swal.fire({
      title: 'Supprimer ce trajet?',
      text: 'Cette action est irréversible',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer',
    }).then((result) => {
      if (result.isConfirmed) {
        this.tripsService.deleteTrip(id).subscribe({
          next: () => {
            Swal.fire('Supprimé!', 'Le trajet a été supprimé', 'success');
            this.loadTripsHistory();
          },
          error: () => {
            Swal.fire('Erreur', 'Erreur lors de la suppression', 'error');
          },
        });
      }
    });
  }

  cancelReservation(reservationId: number) {
    Swal.fire({
      title: 'Annuler cette réservation?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, annuler',
    }).then((result) => {
      if (result.isConfirmed) {
        this.reservationsService.cancelReservation(reservationId).subscribe({
          next: () => {
            Swal.fire('Annulé!', 'La réservation a été annulée', 'success');
            this.loadTripsHistory();
          },
          error: () => {
            Swal.fire('Erreur', 'Erreur lors de l\'annulation', 'error');
          },
        });
      }
    });
  }

  openReviewModal(trip: any) {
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
      if (result.isConfirmed && result.value) {
        this.reviewsService.createOrUpdateReview(trip.id, result.value).subscribe({
          next: () => {
            Swal.fire('Succès!', 'Votre avis a été enregistré', 'success');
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
}

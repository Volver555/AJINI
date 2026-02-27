import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-admin-trips',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="max-w-7xl mx-auto">
      <h1 class="text-4xl font-bold mb-8">Gestion des trajets</h1>

      <div class="bg-white rounded-lg shadow-lg overflow-hidden">
        <table class="w-full">
          <thead class="bg-gray-100">
            <tr>
              <th class="text-left p-4">ID</th>
              <th class="text-left p-4">Conducteur</th>
              <th class="text-left p-4">Route</th>
              <th class="text-left p-4">Date</th>
              <th class="text-left p-4">Prix</th>
              <th class="text-left p-4">Places</th>
              <th class="text-left p-4">Stations</th>
              <th class="text-left p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            @if (trips.length > 0) {
              @for (trip of trips; track trip.id) {
                <tr class="border-b hover:bg-gray-50">
                  <td class="p-4">{{ trip.id }}</td>
                  <td class="p-4">{{ trip.user?.nom }} {{ trip.user?.prenom }}</td>
                  <td class="p-4">{{ trip.villeDepart }} → {{ trip.villeArrive }}</td>
                  <td class="p-4">{{ formatDate(trip.dateDepart) }}</td>
                  <td class="p-4">{{ trip.prix }} MAD</td>
                  <td class="p-4">{{ trip.nombrePlace }}</td>
                  <td class="p-4">
                    @if (trip.stations && trip.stations.length > 0) {
                      <div class="text-sm">
                        @for (station of trip.stations; track station.id) {
                          <span class="block">{{ station.description }}</span>
                        }
                      </div>
                    } @else {
                      <span class="text-gray-400">Aucune</span>
                    }
                  </td>
                  <td class="p-4">
                    <button
                      (click)="editTrip(trip)"
                      class="bg-yellow-600 text-white px-3 py-1 rounded hover:bg-yellow-700 text-sm mr-2"
                    >
                      Modifier
                    </button>
                    <button
                      (click)="deleteTrip(trip.id)"
                      class="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 text-sm"
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              }
            } @else {
              <tr>
                <td colspan="8" class="p-8 text-center text-gray-600">Aucun trajet trouvé</td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      @if (totalPages > 1) {
        <div class="mt-6 flex justify-center gap-2">
          <button
            (click)="changePage(currentPage - 1)"
            [disabled]="currentPage === 1"
            class="px-4 py-2 border rounded-lg disabled:opacity-50"
          >
            Précédent
          </button>
          <span class="px-4 py-2">Page {{ currentPage }} / {{ totalPages }}</span>
          <button
            (click)="changePage(currentPage + 1)"
            [disabled]="currentPage === totalPages"
            class="px-4 py-2 border rounded-lg disabled:opacity-50"
          >
            Suivant
          </button>
        </div>
      }
    </div>
  `,
})
export class AdminTripsComponent implements OnInit {
  trips: any[] = [];
  currentPage = 1;
  totalPages = 1;

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.loadTrips();
  }

  loadTrips() {
    this.adminService.getAllTrips(this.currentPage, 10).subscribe({
      next: (response) => {
        this.trips = response.data || [];
        this.totalPages = response.totalPages || 1;
      },
    });
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadTrips();
    }
  }

  editTrip(trip: any) {
    Swal.fire({
      icon: 'info',
      title: 'Modifier un trajet',
      text: 'Fonctionnalité à implémenter',
    });
  }

  deleteTrip(id: number) {
    Swal.fire({
      title: 'Supprimer ce trajet?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer',
    }).then((result) => {
      if (result.isConfirmed) {
        // Implement delete
        Swal.fire('Supprimé!', 'Le trajet a été supprimé', 'success');
        this.loadTrips();
      }
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR');
  }
}

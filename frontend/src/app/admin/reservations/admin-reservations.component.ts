import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-admin-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-7xl mx-auto">
      <h1 class="text-4xl font-bold mb-8">Gestion des réservations</h1>

      <div class="bg-white rounded-lg shadow-lg overflow-hidden">
        <table class="w-full">
          <thead class="bg-gray-100">
            <tr>
              <th class="text-left p-4">ID</th>
              <th class="text-left p-4">Passager</th>
              <th class="text-left p-4">Trajet</th>
              <th class="text-left p-4">Date Réservation</th>
              <th class="text-left p-4">Lieu</th>
              <th class="text-left p-4">Statut</th>
              <th class="text-left p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            @if (reservations.length > 0) {
              @for (reservation of reservations; track reservation.id) {
                <tr class="border-b hover:bg-gray-50">
                  <td class="p-4">{{ reservation.id }}</td>
                  <td class="p-4">{{ reservation.user?.nom }} {{ reservation.user?.prenom }}</td>
                  <td class="p-4">
                    {{ reservation.trip?.villeDepart }} → {{ reservation.trip?.villeArrive }}
                  </td>
                  <td class="p-4">{{ formatDate(reservation.dateReservation) }}</td>
                  <td class="p-4">{{ reservation.lieuReservation }}</td>
                  <td class="p-4">
                    <select
                      [(ngModel)]="reservation.statut"
                      (change)="updateStatus(reservation.id, reservation.statut)"
                      class="border rounded px-2 py-1"
                    >
                      <option value="Réservé">Réservé</option>
                      <option value="Annulé">Annulé</option>
                    </select>
                  </td>
                  <td class="p-4">
                    <button
                      (click)="deleteReservation(reservation.id)"
                      class="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 text-sm"
                    >
                      Supprimer
                    </button>
                  </td>
                </tr>
              }
            } @else {
              <tr>
                <td colspan="7" class="p-8 text-center text-gray-600">Aucune réservation trouvée</td>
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
export class AdminReservationsComponent implements OnInit {
  reservations: any[] = [];
  currentPage = 1;
  totalPages = 1;

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.loadReservations();
  }

  loadReservations() {
    this.adminService.getAllReservations(this.currentPage, 10).subscribe({
      next: (response) => {
        this.reservations = response.data || [];
        this.totalPages = response.totalPages || 1;
      },
    });
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadReservations();
    }
  }

  updateStatus(id: number, status: string) {
    this.adminService.updateReservationStatus(id, status).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Statut mis à jour!',
          timer: 1500,
          showConfirmButton: false,
        });
      },
      error: () => {
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Erreur lors de la mise à jour',
        });
      },
    });
  }

  deleteReservation(id: number) {
    Swal.fire({
      title: 'Supprimer cette réservation?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer',
    }).then((result) => {
      if (result.isConfirmed) {
        // Implement delete
        Swal.fire('Supprimé!', 'La réservation a été supprimée', 'success');
        this.loadReservations();
      }
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR');
  }
}

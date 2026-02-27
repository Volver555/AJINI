import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="max-w-7xl mx-auto">
      <div class="flex justify-between items-center mb-8">
        <h1 class="text-4xl font-bold">Gestion des utilisateurs</h1>
        <button
          (click)="openCreateModal()"
          class="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
        >
          + Nouvel utilisateur
        </button>
      </div>

      <!-- Search -->
      <div class="mb-6">
        <input
          type="text"
          [(ngModel)]="searchQuery"
          (input)="onSearch()"
          placeholder="Rechercher par nom, prénom ou email..."
          class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>

      <!-- Users Table -->
      <div class="bg-white rounded-lg shadow-lg overflow-hidden">
        <table class="w-full">
          <thead class="bg-gray-100">
            <tr>
              <th class="text-left p-4">ID</th>
              <th class="text-left p-4">Nom</th>
              <th class="text-left p-4">Email</th>
              <th class="text-left p-4">Téléphone</th>
              <th class="text-left p-4">Ville</th>
              <th class="text-left p-4">Type</th>
              <th class="text-left p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            @if (users.length > 0) {
              @for (user of users; track user.id) {
                <tr class="border-b hover:bg-gray-50">
                  <td class="p-4">{{ user.id }}</td>
                  <td class="p-4">{{ user.nom }} {{ user.prenom }}</td>
                  <td class="p-4">{{ user.email }}</td>
                  <td class="p-4">{{ user.telephone }}</td>
                  <td class="p-4">{{ user.ville }}</td>
                  <td class="p-4">
                    <span [class]="'px-2 py-1 rounded text-sm ' + (user.noPermis ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800')">
                      {{ user.noPermis ? 'Conducteur' : 'Passager' }}
                    </span>
                  </td>
                  <td class="p-4">
                    <div class="flex gap-2">
                      <button
                        (click)="editUser(user)"
                        class="bg-yellow-600 text-white px-3 py-1 rounded hover:bg-yellow-700 text-sm"
                      >
                        Modifier
                      </button>
                      <button
                        (click)="deleteUser(user.id)"
                        class="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 text-sm"
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              }
            } @else {
              <tr>
                <td colspan="7" class="p-8 text-center text-gray-600">Aucun utilisateur trouvé</td>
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
export class AdminUsersComponent implements OnInit {
  users: any[] = [];
  currentPage = 1;
  totalPages = 1;
  limit = 10;
  searchQuery = '';

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.adminService.getAllUsers(this.currentPage, this.limit, this.searchQuery || undefined).subscribe({
      next: (response) => {
        this.users = response.data || [];
        this.totalPages = response.totalPages || 1;
        this.currentPage = response.page || 1;
      },
    });
  }

  onSearch() {
    this.currentPage = 1;
    this.loadUsers();
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadUsers();
    }
  }

  openCreateModal() {
    Swal.fire({
      icon: 'info',
      title: 'Créer un utilisateur',
      text: 'Fonctionnalité à implémenter',
    });
  }

  editUser(user: any) {
    Swal.fire({
      icon: 'info',
      title: 'Modifier un utilisateur',
      text: 'Fonctionnalité à implémenter',
    });
  }

  deleteUser(id: number) {
    Swal.fire({
      title: 'Supprimer cet utilisateur?',
      text: 'Cette action est irréversible et supprimera toutes les données associées',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer',
    }).then((result) => {
      if (result.isConfirmed) {
        this.adminService.deleteUser(id).subscribe({
          next: () => {
            Swal.fire('Supprimé!', 'L\'utilisateur a été supprimé', 'success');
            this.loadUsers();
          },
          error: () => {
            Swal.fire('Erreur', 'Erreur lors de la suppression', 'error');
          },
        });
      }
    });
  }
}

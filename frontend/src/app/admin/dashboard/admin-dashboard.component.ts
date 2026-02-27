import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="max-w-7xl mx-auto">
      <h1 class="text-4xl font-bold mb-8">Tableau de bord Admin</h1>

      <!-- Statistics Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div class="bg-blue-600 text-white p-6 rounded-lg shadow-lg">
          <div class="text-4xl font-bold mb-2">{{ stats?.users || 0 }}</div>
          <div class="text-xl">Utilisateurs</div>
        </div>
        <div class="bg-green-600 text-white p-6 rounded-lg shadow-lg">
          <div class="text-4xl font-bold mb-2">{{ stats?.trips || 0 }}</div>
          <div class="text-xl">Trajets</div>
        </div>
        <div class="bg-yellow-600 text-white p-6 rounded-lg shadow-lg">
          <div class="text-4xl font-bold mb-2">{{ stats?.reservations || 0 }}</div>
          <div class="text-xl">Réservations</div>
        </div>
        <div class="bg-purple-600 text-white p-6 rounded-lg shadow-lg">
          <div class="text-4xl font-bold mb-2">{{ stats?.contacts || 0 }}</div>
          <div class="text-xl">Messages Contact</div>
        </div>
      </div>

      <!-- Latest Trips -->
      <div class="bg-white rounded-lg shadow-lg p-6 mb-8">
        <h2 class="text-2xl font-bold mb-4">Derniers trajets</h2>
        @if (latestTrips && latestTrips.length > 0) {
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b">
                  <th class="text-left p-2">ID</th>
                  <th class="text-left p-2">Conducteur</th>
                  <th class="text-left p-2">Route</th>
                  <th class="text-left p-2">Date</th>
                  <th class="text-left p-2">Prix</th>
                  <th class="text-left p-2">Places</th>
                </tr>
              </thead>
              <tbody>
                @for (trip of latestTrips; track trip.id) {
                  <tr class="border-b hover:bg-gray-50">
                    <td class="p-2">{{ trip.id }}</td>
                    <td class="p-2">{{ trip.user?.nom }} {{ trip.user?.prenom }}</td>
                    <td class="p-2">{{ trip.villeDepart }} → {{ trip.villeArrive }}</td>
                    <td class="p-2">{{ formatDate(trip.dateDepart) }}</td>
                    <td class="p-2">{{ trip.prix }} MAD</td>
                    <td class="p-2">{{ trip.nombrePlace }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <p class="text-gray-600">Aucun trajet</p>
        }
      </div>

      <!-- Latest Contacts -->
      <div class="bg-white rounded-lg shadow-lg p-6">
        <h2 class="text-2xl font-bold mb-4">Derniers messages de contact</h2>
        @if (latestContacts && latestContacts.length > 0) {
          <div class="space-y-4">
            @for (contact of latestContacts; track contact.id) {
              <div class="border-l-4 border-blue-500 pl-4 py-2 bg-gray-50 rounded">
                <div class="flex justify-between items-start">
                  <div>
                    <p class="font-semibold">{{ contact.nomComplet }}</p>
                    <p class="text-sm text-gray-600">{{ contact.sujet }}</p>
                    <p class="text-xs text-gray-500">{{ contact.emailContact }}</p>
                  </div>
                </div>
                <p class="text-gray-700 mt-2">{{ contact.messageContact }}</p>
              </div>
            }
          </div>
        } @else {
          <p class="text-gray-600">Aucun message</p>
        }
      </div>
    </div>
  `,
})
export class AdminDashboardComponent implements OnInit {
  stats: any = {};
  latestTrips: any[] = [];
  latestContacts: any[] = [];

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.loadStatistics();
  }

  loadStatistics() {
    this.adminService.getStatistics().subscribe({
      next: (data) => {
        this.stats = {
          users: data.users,
          trips: data.trips,
          reservations: data.reservations,
          contacts: data.contacts,
        };
        this.latestTrips = data.latestTrips || [];
        this.latestContacts = data.latestContacts || [];
      },
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR');
  }
}

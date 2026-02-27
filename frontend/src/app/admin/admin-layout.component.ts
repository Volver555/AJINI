import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { AdminService } from '../services/admin.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <header class="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <h1 class="text-2xl font-bold">Admin Panel</h1>
        </div>
        <button
          (click)="logout()"
          class="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
        >
          Déconnexion
        </button>
      </header>

      <div class="flex">
        <!-- Sidebar -->
        <aside class="w-64 bg-white border-r border-gray-200 min-h-screen p-4">
          <nav class="space-y-2">
            <a
              routerLink="/admin"
              routerLinkActive="bg-blue-100 text-blue-600"
              class="block px-4 py-2 rounded-lg hover:bg-gray-100 transition"
            >
              <i class="fas fa-chart-line mr-2"></i>
              Dashboard
            </a>
            <a
              routerLink="/admin/users"
              routerLinkActive="bg-blue-100 text-blue-600"
              class="block px-4 py-2 rounded-lg hover:bg-gray-100 transition"
            >
              <i class="fas fa-users mr-2"></i>
              Utilisateurs
            </a>
            <a
              routerLink="/admin/trips"
              routerLinkActive="bg-blue-100 text-blue-600"
              class="block px-4 py-2 rounded-lg hover:bg-gray-100 transition"
            >
              <i class="fas fa-route mr-2"></i>
              Trajets
            </a>
            <a
              routerLink="/admin/reservations"
              routerLinkActive="bg-blue-100 text-blue-600"
              class="block px-4 py-2 rounded-lg hover:bg-gray-100 transition"
            >
              <i class="fas fa-calendar-check mr-2"></i>
              Réservations
            </a>
            <a
              routerLink="/admin/contact"
              routerLinkActive="bg-blue-100 text-blue-600"
              class="block px-4 py-2 rounded-lg hover:bg-gray-100 transition"
            >
              <i class="fas fa-inbox mr-2"></i>
              Contact
            </a>
          </nav>
        </aside>

        <!-- Main Content -->
        <main class="flex-1 p-8">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
})
export class AdminLayoutComponent {
  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}


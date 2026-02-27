import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './admin-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
      },
      {
        path: 'users',
        loadComponent: () => import('./users/admin-users.component').then(m => m.AdminUsersComponent),
      },
      {
        path: 'trips',
        loadComponent: () => import('./trips/admin-trips.component').then(m => m.AdminTripsComponent),
      },
      {
        path: 'reservations',
        loadComponent: () => import('./reservations/admin-reservations.component').then(m => m.AdminReservationsComponent),
      },
      {
        path: 'contact',
        loadComponent: () => import('./contact/admin-contact.component').then(m => m.AdminContactComponent),
      },
    ],
  },
];


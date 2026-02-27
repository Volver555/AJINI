import { Routes } from '@angular/router';
import { DashboardLayoutComponent } from './dashboard-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: DashboardLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./accueil/accueil.component').then(m => m.AccueilComponent),
      },
      {
        path: 'mes-trajets',
        loadComponent: () => import('./mes-trajets/mes-trajets.component').then(m => m.MesTrajetsComponent),
      },
      {
        path: 'messagerie',
        loadComponent: () => import('./messagerie/messagerie.component').then(m => m.MessagerieComponent),
      },
      {
        path: 'profil',
        loadComponent: () => import('./profil/profil.component').then(m => m.ProfilComponent),
      },
      {
        path: 'trajet/:id',
        loadComponent: () => import('./trajet-details/trajet-details.component').then(m => m.TrajetDetailsComponent),
      },
    ],
  },
];


import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet, RouterLinkActive, ActivatedRoute } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UsersService } from '../services/users.service';
import { MessagesService } from '../services/messages.service';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <!-- Header -->
      <header class="bg-white/95 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40">
        <div class="px-6 lg:px-8 py-4 flex items-center justify-between">
          <div class="flex items-center gap-6">
            <button 
              (click)="toggleSidebar()" 
              class="text-gray-700 hover:text-gray-900 transition-colors p-2 rounded-lg hover:bg-gray-100"
              title="Toggle sidebar"
            >
              <i class="fas fa-bars text-xl"></i>
            </button>
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-gradient-to-br from-gray-900 to-black rounded-lg flex items-center justify-center">
                <span class="text-white font-bold text-lg" style="font-family: 'Space Grotesk', sans-serif;">AJ</span>
              </div>
              <div class="hidden md:block">
                <h1 class="text-xl font-bold text-gray-900" style="font-family: 'Space Grotesk', sans-serif;">AJINI</h1>
                <p class="text-xs text-gray-500">Covoiturage</p>
              </div>
            </div>
          </div>
          <div class="flex items-center gap-4">
            <div class="relative hidden md:block">
              <i class="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              <input
                type="text"
                placeholder="Rechercher des trajets..."
                class="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition"
              />
            </div>
            <div class="flex items-center gap-3">
              @if (user) {
                <div class="hidden md:flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-50 transition cursor-pointer">
                  <img
                    [src]="user?.photo ? getUploadUrl(user.photo) : getAvatarUrl(user)"
                    alt="Profile"
                    class="w-8 h-8 rounded-full object-cover border-2 border-gray-900"
                  />
                  <div class="hidden lg:block">
                    <p class="text-sm font-semibold text-gray-900">{{ user?.nom }} {{ user?.prenom }}</p>
                    <p class="text-xs text-gray-500">{{ user?.noPermis ? 'Conducteur' : 'Passager' }}</p>
                  </div>
                </div>
              }
              @if (messageCount > 0) {
                <button
                  routerLink="/dashboard/messagerie"
                  class="relative p-2 rounded-lg hover:bg-gray-100 transition"
                >
                  <i class="fas fa-envelope text-xl text-gray-700"></i>
                  <span class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {{ messageCount }}
                  </span>
                </button>
              }
            </div>
          </div>
        </div>
      </header>

      <div class="flex relative">
        <!-- Sidebar - Sticky on desktop, fixed overlay on mobile -->
        <aside
          class="fixed lg:fixed top-16 lg:top-16 left-0 h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] bg-white z-50 transition-transform duration-300 ease-in-out"
          [class.translate-x-0]="sidebarOpen"
          [class.-translate-x-full]="!sidebarOpen"
          style="width: 20rem; border-right: 1px solid rgba(229, 231, 235, 0.5);"
        >
          <div class="h-full flex flex-col overflow-y-auto">
            <div class="p-6 pb-4 border-b border-gray-200">
              <!-- User Profile Block -->
              <div class="bg-gradient-to-br from-gray-900 to-black text-white p-5 rounded-xl mb-4">
                <div class="flex items-center gap-4 mb-3">
                  <img
                    [src]="user?.photo ? getUploadUrl(user.photo) : getAvatarUrl(user, 'ffffff', '111827')"
                    alt="Profile"
                    class="w-16 h-16 rounded-full object-cover border-3 border-white/30"
                  />
                  <div class="flex-1 min-w-0">
                    <h6 class="font-bold text-lg truncate" style="font-family: 'Space Grotesk', sans-serif;">
                      {{ user?.nom }} {{ user?.prenom }}
                    </h6>
                    <p class="text-sm opacity-90 flex items-center gap-1">
                      <i class="fas fa-{{ user?.noPermis ? 'car' : 'user' }} text-xs"></i>
                      {{ user?.noPermis ? 'Conducteur' : 'Passager' }}
                    </p>
                  </div>
                </div>
                <button
                  routerLink="/dashboard/profil"
                  class="w-full bg-white/20 hover:bg-white/30 text-white text-sm font-semibold py-2 rounded-lg transition mt-2 backdrop-blur-sm"
                >
                  Voir mon profil
                </button>
              </div>
            </div>

            <!-- Navigation -->
            <nav class="flex-1 overflow-y-auto p-4 space-y-1">
              <a
                routerLink="/dashboard"
                routerLinkActive="bg-gray-100 text-gray-900 border-l-4 border-gray-900"
                [routerLinkActiveOptions]="{exact: true}"
                (click)="navigateAndCloseSidebar('/dashboard')"
                class="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-all duration-200 group cursor-pointer"
              >
                <div class="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-100 group-hover:bg-gray-200 transition">
                  <i class="fas fa-home text-gray-900"></i>
                </div>
                <span class="font-medium">Accueil</span>
              </a>
              <a
                routerLink="/dashboard/mes-trajets"
                routerLinkActive="bg-gray-100 text-gray-900 border-l-4 border-gray-900"
                (click)="navigateAndCloseSidebar('/dashboard/mes-trajets')"
                class="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-all duration-200 group cursor-pointer"
              >
                <div class="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-100 group-hover:bg-gray-200 transition">
                  <i class="fas fa-route text-gray-900"></i>
                </div>
                <span class="font-medium">Mes trajets</span>
              </a>
              <a
                routerLink="/dashboard/messagerie"
                routerLinkActive="bg-gray-100 text-gray-900 border-l-4 border-gray-900"
                (click)="navigateAndCloseSidebar('/dashboard/messagerie')"
                class="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-all duration-200 group relative cursor-pointer"
              >
                <div class="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-100 group-hover:bg-gray-200 transition">
                  <i class="fas fa-envelope text-gray-900"></i>
                </div>
                <span class="font-medium flex-1">Messagerie</span>
                @if (messageCount > 0) {
                  <span class="bg-red-500 text-white text-xs px-2.5 py-1 rounded-full font-bold min-w-[24px] text-center">
                    {{ messageCount }}
                  </span>
                }
              </a>
              <a
                routerLink="/dashboard/profil"
                routerLinkActive="bg-gray-100 text-gray-900 border-l-4 border-gray-900"
                (click)="navigateAndCloseSidebar('/dashboard/profil')"
                class="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-all duration-200 group cursor-pointer"
              >
                <div class="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-100 group-hover:bg-gray-200 transition">
                  <i class="fas fa-user text-gray-900"></i>
                </div>
                <span class="font-medium">Profil</span>
              </a>
              
              <hr class="my-4 border-gray-200" />
              
              <button
                (click)="logout()"
                class="w-full flex items-center gap-4 p-3 rounded-lg hover:bg-red-50 transition-all duration-200 text-red-600 group"
              >
                <div class="w-10 h-10 flex items-center justify-center rounded-lg bg-red-50 group-hover:bg-red-100 transition">
                  <i class="fas fa-sign-out-alt text-red-600"></i>
                </div>
                <span class="font-medium">Déconnexion</span>
              </button>
            </nav>
          </div>
        </aside>

        <!-- Main Content -->
        <main class="flex-1 transition-all duration-300" [style.margin-left.px]="(sidebarOpen && isDesktop) ? 320 : 0">
          <div class="p-6 lg:p-8">
            <router-outlet></router-outlet>
          </div>
        </main>
      </div>

      <!-- Overlay -->
      @if (sidebarOpen) {
        <div
          class="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          (click)="toggleSidebar()"
        ></div>
      }
    </div>
  `,
})
export class DashboardLayoutComponent implements OnInit, OnDestroy {
  sidebarOpen = true; // Open by default on desktop
  user: any = null;
  messageCount = 0;
  
  get isDesktop(): boolean {
    return typeof window !== 'undefined' && window.innerWidth >= 1024;
  }

  constructor(
    private authService: AuthService,
    private usersService: UsersService,
    private messagesService: MessagesService,
    private apiService: ApiService,
    private router: Router,
  ) {
    // Set initial state based on screen size
    if (typeof window !== 'undefined') {
      this.sidebarOpen = window.innerWidth >= 1024;
    }
  }

  ngOnInit() {
    this.loadUser();
    this.loadMessageCount();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    // On desktop (>= 1024px), always show sidebar
    if (event.target.innerWidth >= 1024) {
      this.sidebarOpen = true;
    } else if (event.target.innerWidth < 1024 && this.sidebarOpen) {
      // On mobile, close if it was open
      this.sidebarOpen = false;
    }
  }

  ngOnDestroy() {
    // Cleanup handled by Angular
  }

  navigateAndCloseSidebar(route: string) {
    this.router.navigate([route]).then(() => {
      // Close sidebar on mobile after navigation
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        this.sidebarOpen = false;
      }
    });
  }

  loadMessageCount() {
    this.messagesService.getReceivedMessages().subscribe({
      next: (messages) => {
        this.messageCount = messages.length;
      },
    });
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  loadUser() {
    this.usersService.getCurrentUser().subscribe({
      next: (user) => {
        this.user = user;
      },
    });
  }

  getAvatarUrl(user: any, bgColor: string = '111827', textColor: string = 'fff'): string {
    if (!user) return '';
    const name = `${user.nom || ''} ${user.prenom || ''}`.trim();
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${bgColor}&color=${textColor}&size=128`;
  }

  getUploadUrl(photo: string): string {
    return `${this.apiService.uploadsUrl}/${photo}`;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}


import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { UsersService } from '../../services/users.service';
import { VehiclesService } from '../../services/vehicles.service';
import { TripsService } from '../../services/trips.service';
import { ReservationsService } from '../../services/reservations.service';
import { ApiService } from '../../services/api.service';
import Swal from 'sweetalert2';
import { gsap } from 'gsap';

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="max-w-6xl mx-auto space-y-6">
      <!-- Header -->
      <div class="bg-gradient-to-r from-gray-900 to-black text-white p-8 rounded-xl" #profileHeader>
        <div class="flex items-center justify-between flex-wrap gap-6">
          <div class="flex items-center gap-6">
            <div class="relative">
              <img
                [src]="user?.photo ? getUploadUrl(user.photo) : 'assets/images/default-avatar.png'"
                alt="Profile"
                class="w-24 h-24 rounded-full object-cover border-4 border-white"
              />
              <button
                (click)="fileInput.click()"
                class="absolute bottom-0 right-0 bg-gray-800 hover:bg-gray-700 text-white p-2 rounded-full transition"
                title="Changer la photo"
              >
                <i class="fas fa-camera text-sm"></i>
              </button>
              <input
                type="file"
                #fileInput
                accept="image/*"
                (change)="onFileSelected($event)"
                class="hidden"
              />
            </div>
            <div>
              <h1 class="text-4xl font-bold mb-2">{{ user?.prenom }} {{ user?.nom }}</h1>
              <p class="text-gray-300">{{ user?.email }}</p>
              <p class="text-gray-400 text-sm mt-1">
                <i class="fas fa-map-marker-alt mr-2"></i>{{ user?.ville || 'Non spécifié' }}
              </p>
              @if (user?.noPermis) {
                <span class="inline-block mt-2 bg-gray-800 text-white px-3 py-1 rounded-full text-sm">
                  <i class="fas fa-car mr-2"></i>Conducteur
                </span>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- Statistics Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white rounded-xl p-6 border-l-4 border-gray-900" #statCard>
          <div class="flex items-center justify-between mb-2">
            <i class="fas fa-route text-gray-900 text-3xl"></i>
          </div>
          <div class="text-3xl font-bold text-gray-900">{{ stats.totalTrips }}</div>
          <div class="text-sm text-gray-600">Trajets créés</div>
        </div>

        <div class="bg-white rounded-xl p-6 border-l-4 border-gray-700">
          <div class="flex items-center justify-between mb-2">
            <i class="fas fa-check-circle text-gray-700 text-3xl"></i>
          </div>
          <div class="text-3xl font-bold text-gray-900">{{ stats.completedTrips }}</div>
          <div class="text-sm text-gray-600">Trajets complétés</div>
        </div>

        <div class="bg-white rounded-xl p-6 border-l-4 border-gray-800">
          <div class="flex items-center justify-between mb-2">
            <i class="fas fa-ticket-alt text-gray-800 text-3xl"></i>
          </div>
          <div class="text-3xl font-bold text-gray-900">{{ stats.totalReservations }}</div>
          <div class="text-sm text-gray-600">Réservations</div>
        </div>

        <div class="bg-white rounded-xl p-6 border-l-4 border-black">
          <div class="flex items-center justify-between mb-2">
            <i class="fas fa-coins text-black text-3xl"></i>
          </div>
          <div class="text-3xl font-bold text-gray-900">{{ stats.totalEarned.toFixed(0) }}</div>
          <div class="text-sm text-gray-600">MAD gagnés</div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Left Column: Profile Information -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Personal Information -->
          <div class="bg-white rounded-xl p-8" #infoSection>
            <h2 class="text-2xl font-bold mb-6 text-gray-900 flex items-center gap-2">
              <i class="fas fa-user text-gray-900"></i>Informations personnelles
            </h2>
            <form [formGroup]="profileForm" (ngSubmit)="onUpdateProfile()" class="space-y-6">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="block text-sm font-semibold mb-2 text-gray-700">Nom</label>
                  <input
                    type="text"
                    formControlName="nom"
                    class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none transition"
                  />
                </div>

                <div>
                  <label class="block text-sm font-semibold mb-2 text-gray-700">Prénom</label>
                  <input
                    type="text"
                    formControlName="prenom"
                    class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none transition"
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="block text-sm font-semibold mb-2 text-gray-700">Email</label>
                  <input
                    type="email"
                    formControlName="email"
                    class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none transition"
                  />
                </div>

                <div>
                  <label class="block text-sm font-semibold mb-2 text-gray-700">Téléphone</label>
                  <input
                    type="tel"
                    formControlName="telephone"
                    class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none transition"
                    placeholder="06XXXXXXXX ou 07XXXXXXXX"
                  />
                  @if (profileForm.get('telephone')?.invalid && profileForm.get('telephone')?.touched) {
                    <p class="text-red-600 text-sm mt-1">Format invalide (06 ou 07 + 8 chiffres)</p>
                  }
                </div>
              </div>

              <div>
                <label class="block text-sm font-semibold mb-2 text-gray-700">Ville</label>
                <input
                  type="text"
                  formControlName="ville"
                  list="cities-profile"
                  class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none transition"
                />
                <datalist id="cities-profile">
                  @for (city of filteredCities; track city.city) {
                    <option [value]="city.city"></option>
                  }
                </datalist>
              </div>

              <div>
                <label class="block text-sm font-semibold mb-2 text-gray-700">Numéro de permis (optionnel)</label>
                <input
                  type="text"
                  formControlName="noPermis"
                  class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none transition"
                  placeholder="NN/NNNNNN"
                />
                @if (profileForm.get('noPermis')?.invalid && profileForm.get('noPermis')?.touched) {
                  <p class="text-red-600 text-sm mt-1">Format: NN/NNNNNN</p>
                }
              </div>

              <button
                type="submit"
                [disabled]="profileForm.invalid || isUpdating"
                class="w-full bg-gray-900 hover:bg-black text-white py-3 rounded-lg transition disabled:opacity-50 font-semibold"
              >
                {{ isUpdating ? 'Mise à jour...' : 'Mettre à jour le profil' }}
              </button>
            </form>
          </div>

          <!-- Vehicle Information -->
          @if (user?.noPermis) {
            <div class="bg-white rounded-xl p-8" #infoSection>
              <h2 class="text-2xl font-bold mb-6 text-gray-900 flex items-center gap-2">
                <i class="fas fa-car text-gray-900"></i>Informations du véhicule
              </h2>
              @if (vehicle) {
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label class="block text-sm font-semibold mb-2 text-gray-700">Marque</label>
                    <input
                      type="text"
                      [(ngModel)]="vehicle.marque"
                      class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-semibold mb-2 text-gray-700">Modèle</label>
                    <input
                      type="text"
                      [(ngModel)]="vehicle.modele"
                      class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-semibold mb-2 text-gray-700">Couleur</label>
                    <input
                      type="text"
                      [(ngModel)]="vehicle.couleur"
                      class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-semibold mb-2 text-gray-700">Nombre de places</label>
                    <input
                      type="number"
                      [(ngModel)]="vehicle.nombreDePlace"
                      class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                    />
                  </div>
                </div>
                <button
                  (click)="updateVehicle()"
                  class="mt-6 bg-gray-800 hover:bg-gray-900 text-white px-6 py-3 rounded-lg transition font-semibold"
                >
                  Mettre à jour le véhicule
                </button>
              } @else {
                <div class="text-center py-8">
                  <i class="fas fa-car text-gray-400 text-5xl mb-4"></i>
                  <p class="text-gray-600 mb-4">Aucun véhicule enregistré</p>
                  <button
                    (click)="openVehicleModal()"
                    class="bg-gray-900 hover:bg-black text-white px-6 py-3 rounded-lg transition font-semibold"
                  >
                    Ajouter un véhicule
                  </button>
                </div>
              }
            </div>
          }

          <!-- Change Password -->
          <div class="bg-white rounded-xl p-8" #infoSection>
            <h2 class="text-2xl font-bold mb-6 text-gray-900 flex items-center gap-2">
              <i class="fas fa-lock text-gray-900"></i>Changer le mot de passe
            </h2>
            <form [formGroup]="passwordForm" (ngSubmit)="onChangePassword()" class="space-y-4">
              <div>
                <label class="block text-sm font-semibold mb-2 text-gray-700">Ancien mot de passe</label>
                <input
                  type="password"
                  formControlName="oldPassword"
                  class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none transition"
                />
              </div>
              <div>
                <label class="block text-sm font-semibold mb-2 text-gray-700">Nouveau mot de passe</label>
                <input
                  type="password"
                  formControlName="newPassword"
                  class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none transition"
                />
                @if (passwordForm.get('newPassword')?.invalid && passwordForm.get('newPassword')?.touched) {
                  <p class="text-red-600 text-sm mt-1">Minimum 6 caractères</p>
                }
              </div>
              <button
                type="submit"
                [disabled]="passwordForm.invalid || isChangingPassword"
                class="w-full bg-gray-800 hover:bg-gray-900 text-white py-3 rounded-lg transition disabled:opacity-50 font-semibold"
              >
                {{ isChangingPassword ? 'Changement...' : 'Changer le mot de passe' }}
              </button>
            </form>
          </div>
        </div>

        <!-- Right Column: Activity & Quick Stats -->
        <div class="space-y-6">
          <!-- Recent Activity -->
          <div class="bg-white rounded-xl p-6" #activitySection>
            <h3 class="text-xl font-bold mb-4 text-gray-900 flex items-center gap-2">
              <i class="fas fa-history text-gray-900"></i>Activité récente
            </h3>
            <div class="space-y-4 max-h-96 overflow-y-auto">
              @if (recentActivity.length > 0) {
                @for (activity of recentActivity; track activity.id) {
                  <div class="border-l-4 border-gray-900 pl-4 py-2">
                    <div class="flex items-start justify-between">
                      <div class="flex-1">
                        <p class="text-sm font-semibold text-gray-900">{{ activity.title }}</p>
                        <p class="text-xs text-gray-600 mt-1">{{ activity.description }}</p>
                        <p class="text-xs text-gray-500 mt-1">
                          <i class="fas fa-clock mr-1"></i>{{ formatDate(activity.date) }}
                        </p>
                      </div>
                      <i class="fas {{ activity.icon }} text-gray-700 ml-2"></i>
                    </div>
                  </div>
                }
              } @else {
                <div class="text-center py-8 text-gray-500">
                  <i class="fas fa-inbox text-4xl mb-2"></i>
                  <p>Aucune activité récente</p>
                </div>
              }
            </div>
          </div>

          <!-- Quick Info -->
          <div class="bg-gradient-to-br from-gray-900 to-black text-white rounded-xl p-6" #quickInfo>
            <h3 class="text-xl font-bold mb-4 flex items-center gap-2">
              <i class="fas fa-info-circle"></i>Informations
            </h3>
            <div class="space-y-3 text-sm">
              <div class="flex items-center justify-between">
                <span class="text-gray-300">Membre depuis</span>
                <span class="font-semibold">{{ formatJoinDate(user?.createdAt) }}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-gray-300">Dernière connexion</span>
                <span class="font-semibold">Aujourd'hui</span>
              </div>
              @if (user?.noPermis) {
                <div class="flex items-center justify-between">
                  <span class="text-gray-300">Type de compte</span>
                  <span class="font-semibold bg-gray-800 px-3 py-1 rounded-full">Conducteur</span>
                </div>
              } @else {
                <div class="flex items-center justify-between">
                  <span class="text-gray-300">Type de compte</span>
                  <span class="font-semibold bg-gray-800 px-3 py-1 rounded-full">Passager</span>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ProfilComponent implements OnInit, AfterViewInit {
  @ViewChild('profileHeader') profileHeader!: ElementRef;
  @ViewChild('statCard') statCard!: ElementRef;
  @ViewChild('infoSection') infoSection!: ElementRef;
  @ViewChild('activitySection') activitySection!: ElementRef;
  @ViewChild('quickInfo') quickInfo!: ElementRef;
  
  profileForm: FormGroup;
  passwordForm: FormGroup;
  user: any = null;
  vehicle: any = null;
  cities: any[] = [];
  filteredCities: any[] = [];
  photoPreview: string | null = null;
  selectedFile: File | null = null;
  isUpdating = false;
  isChangingPassword = false;
  stats: any = {
    totalTrips: 0,
    completedTrips: 0,
    totalReservations: 0,
    totalEarned: 0,
  };
  recentActivity: any[] = [];

  constructor(
    private fb: FormBuilder,
    private usersService: UsersService,
    private vehiclesService: VehiclesService,
    private tripsService: TripsService,
    private reservationsService: ReservationsService,
    private apiService: ApiService,
  ) {
    this.profileForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.required, this.phoneValidator]],
      ville: ['', Validators.required],
      noPermis: ['', [this.permitValidator]],
    });

    this.passwordForm = this.fb.group({
      oldPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  ngOnInit(): void {
    this.loadUser();
    this.loadCities();
    this.loadStatistics();
  }

  ngAfterViewInit(): void {
    this.initAnimations();
  }

  initAnimations(): void {
    setTimeout(() => {
      // Profile header fade in
      if (this.profileHeader?.nativeElement) {
        gsap.from(this.profileHeader.nativeElement, {
          opacity: 0,
          y: -30,
          duration: 0.7,
          ease: 'power2.out'
        });
      }

      // Statistics cards stagger
      const statCards = document.querySelectorAll('[class*="border-l-4 border-"]');
      if (statCards.length > 0) {
        gsap.from(statCards, {
          opacity: 0,
          scale: 0.9,
          y: 20,
          duration: 0.5,
          stagger: 0.1,
          ease: 'back.out(1.2)'
        });
      }

      // Info section fade in
      if (this.infoSection?.nativeElement) {
        gsap.from(this.infoSection.nativeElement, {
          opacity: 0,
          x: -40,
          duration: 0.6,
          delay: 0.2,
          ease: 'power2.out'
        });
      }

      // Activity section fade in
      if (this.activitySection?.nativeElement) {
        gsap.from(this.activitySection.nativeElement, {
          opacity: 0,
          x: 40,
          duration: 0.6,
          delay: 0.3,
          ease: 'power2.out'
        });
      }

      // Quick info fade in
      if (this.quickInfo?.nativeElement) {
        gsap.from(this.quickInfo.nativeElement, {
          opacity: 0,
          scale: 0.95,
          duration: 0.6,
          delay: 0.4,
          ease: 'power2.out'
        });
      }

      // Minimalistic hover effects
      const allCards = document.querySelectorAll('[class*="rounded-xl"], [class*="rounded-lg"]');
      allCards.forEach((card: any) => {
        if (card && card.nodeType === 1) {
          card.addEventListener('mouseenter', () => {
            gsap.to(card, {
              scale: 1.01,
              duration: 0.3,
              ease: 'power2.out'
            });
          });
          card.addEventListener('mouseleave', () => {
            gsap.to(card, {
              scale: 1,
              duration: 0.3,
              ease: 'power2.out'
            });
          });
        }
      });

      // Animate activity items
      const activityItems = document.querySelectorAll('[class*="border-l-4 border-gray"]');
      if (activityItems.length > 0) {
        gsap.from(activityItems, {
          opacity: 0,
          x: -20,
          duration: 0.4,
          stagger: 0.05,
          delay: 0.5,
          ease: 'power1.out'
        });
      }
    }, 100);
  }

  loadUser(): void {
    this.usersService.getCurrentUser().subscribe({
      next: (user: any) => {
        this.user = user;
        this.profileForm.patchValue({
          nom: user.nom,
          prenom: user.prenom,
          email: user.email,
          telephone: user.telephone,
          ville: user.ville,
          noPermis: user.noPermis,
        });

        if (user.vehicle) {
          this.vehicle = { ...user.vehicle };
        }
      },
    });
  }

  loadStatistics(): void {
    // Load trips
    this.tripsService.getMyTrips().subscribe({
      next: (trips: any) => {
        if (!trips) trips = [];
        const now = new Date();
        this.stats.totalTrips = trips.length;
        this.stats.completedTrips = trips.filter((trip: any) => {
          if (!trip.dateDepart || !trip.heureDepart) return false;
          try {
            const tripDate = new Date(trip.dateDepart + 'T' + trip.heureDepart);
            return tripDate <= now;
          } catch {
            return false;
          }
        }).length;

        // Calculate earnings
        this.stats.totalEarned = trips.reduce((sum: number, trip: any) => {
          if (!trip.dateDepart || !trip.heureDepart || !trip.prix) return sum;
          try {
            const tripDate = new Date(trip.dateDepart + 'T' + trip.heureDepart);
            if (tripDate <= now && trip.nombrePlace !== undefined) {
              const seatsTaken = (trip.nombrePlaceInitial || 5) - trip.nombrePlace;
              return sum + (trip.prix * seatsTaken);
            }
          } catch {}
          return sum;
        }, 0);

        // Add trip activities
        trips.slice(0, 5).forEach((trip: any) => {
          this.recentActivity.push({
            id: trip.id,
            title: `Trajet créé: ${trip.villeDepart} → ${trip.villeArrive}`,
            description: `${trip.prix} MAD`,
            date: trip.dateDepart,
            icon: 'fa-route',
          });
        });
      },
    });

    // Load reservations
    this.reservationsService.getMyReservations().subscribe({
      next: (reservations: any) => {
        if (!reservations) reservations = [];
        this.stats.totalReservations = reservations.length;

        // Add reservation activities
        reservations.slice(0, 5).forEach((res: any) => {
          this.recentActivity.push({
            id: res.id,
            title: `Réservation: ${res.trip?.villeDepart} → ${res.trip?.villeArrive}`,
            description: `Statut: ${res.statut}`,
            date: res.trip?.dateDepart,
            icon: 'fa-ticket-alt',
          });
        });

        // Sort activities by date
        this.recentActivity.sort((a, b) => {
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        });
        this.recentActivity = this.recentActivity.slice(0, 10);
      },
    });
  }

  loadCities(): void {
    this.apiService.get<any[]>('assets/cities.json').subscribe({
      next: (data: any) => {
        this.cities = data;
        this.filteredCities = data.slice(0, 100);
      },
    });
  }

  phoneValidator(control: AbstractControl): ValidationErrors | null {
    const phone = control.value;
    if (!phone) return null;
    const phoneRegex = /^(06|07)\d{8}$/;
    return phoneRegex.test(phone) ? null : { invalidPhone: true };
  }

  permitValidator(control: AbstractControl): ValidationErrors | null {
    const permit = control.value;
    if (!permit) return null;
    const permitRegex = /^\d{2}\/\d{6,7}$/;
    return permitRegex.test(permit) ? null : { invalidPermit: true };
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.photoPreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  onUpdateProfile(): void {
    if (this.profileForm.valid) {
      this.isUpdating = true;
      const formData = new FormData();
      
      Object.keys(this.profileForm.value).forEach(key => {
        formData.append(key, this.profileForm.value[key]);
      });

      if (this.selectedFile) {
        formData.append('photo', this.selectedFile);
      }

      this.usersService.updateProfile(formData).subscribe({
        next: () => {
          this.isUpdating = false;
          Swal.fire({
            icon: 'success',
            title: 'Profil mis à jour!',
            text: 'Votre profil a été mis à jour avec succès',
          });
          this.loadUser();
          this.selectedFile = null;
          this.photoPreview = null;
        },
        error: () => {
          this.isUpdating = false;
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: 'Erreur lors de la mise à jour',
          });
        },
      });
    }
  }

  onChangePassword(): void {
    if (this.passwordForm.valid) {
      this.isChangingPassword = true;
      const { oldPassword, newPassword } = this.passwordForm.value;
      this.usersService.updatePassword(oldPassword, newPassword).subscribe({
        next: () => {
          this.isChangingPassword = false;
          Swal.fire({
            icon: 'success',
            title: 'Mot de passe changé!',
            text: 'Votre mot de passe a été changé avec succès',
          });
          this.passwordForm.reset();
        },
        error: () => {
          this.isChangingPassword = false;
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: 'L\'ancien mot de passe est incorrect',
          });
        },
      });
    }
  }

  updateVehicle(): void {
    if (!this.vehicle || !this.user) return;

    Swal.fire({
      title: 'Mettre à jour le véhicule',
      html: `
        <div class="text-left space-y-4">
          <div>
            <label class="block text-sm font-medium mb-2">Marque</label>
            <input type="text" id="marque" value="${this.vehicle.marque || ''}" class="w-full px-4 py-2 border rounded-lg" required>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Modèle</label>
            <input type="text" id="modele" value="${this.vehicle.modele || ''}" class="w-full px-4 py-2 border rounded-lg" required>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Couleur</label>
            <input type="text" id="couleur" value="${this.vehicle.couleur || ''}" class="w-full px-4 py-2 border rounded-lg" required>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Nombre de places</label>
            <input type="number" id="nombreDePlace" value="${this.vehicle.nombreDePlace || 5}" min="2" max="9" class="w-full px-4 py-2 border rounded-lg" required>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Enregistrer',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#111827',
      cancelButtonColor: '#6b7280',
      width: '500px',
      preConfirm: () => {
        const marque = (document.getElementById('marque') as HTMLInputElement).value;
        const modele = (document.getElementById('modele') as HTMLInputElement).value;
        const couleur = (document.getElementById('couleur') as HTMLInputElement).value;
        const nombreDePlace = (document.getElementById('nombreDePlace') as HTMLInputElement).value;

        if (!marque || !modele || !couleur || !nombreDePlace) {
          Swal.showValidationMessage('Tous les champs sont requis');
          return false;
        }

        return { marque, modele, couleur, nombreDePlace: +nombreDePlace };
      },
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        this.vehiclesService.updateVehicle(this.vehicle.id, result.value).subscribe({
          next: (vehicle: any) => {
            this.vehicle = vehicle;
            Swal.fire({
              icon: 'success',
              title: 'Véhicule mis à jour!',
              text: 'Les informations du véhicule ont été mises à jour',
            });
            this.loadUser();
          },
          error: (err: any) => {
            Swal.fire({
              icon: 'error',
              title: 'Erreur',
              text: err.error?.message || 'Erreur lors de la mise à jour du véhicule',
            });
          },
        });
      }
    });
  }

  openVehicleModal(): void {
    Swal.fire({
      title: 'Ajouter un véhicule',
      html: `
        <div class="text-left space-y-4">
          <div>
            <label class="block text-sm font-medium mb-2">Marque</label>
            <input type="text" id="marque" class="w-full px-4 py-2 border rounded-lg" required>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Modèle</label>
            <input type="text" id="modele" class="w-full px-4 py-2 border rounded-lg" required>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Couleur</label>
            <input type="text" id="couleur" class="w-full px-4 py-2 border rounded-lg" required>
          </div>
          <div>
            <label class="block text-sm font-medium mb-2">Nombre de places</label>
            <input type="number" id="nombreDePlace" value="5" min="2" max="9" class="w-full px-4 py-2 border rounded-lg" required>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Ajouter',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#111827',
      cancelButtonColor: '#6b7280',
      width: '500px',
      preConfirm: () => {
        const marque = (document.getElementById('marque') as HTMLInputElement).value;
        const modele = (document.getElementById('modele') as HTMLInputElement).value;
        const couleur = (document.getElementById('couleur') as HTMLInputElement).value;
        const nombreDePlace = (document.getElementById('nombreDePlace') as HTMLInputElement).value;

        if (!marque || !modele || !couleur || !nombreDePlace) {
          Swal.showValidationMessage('Tous les champs sont requis');
          return false;
        }

        return { 
          userId: this.user?.id,
          marque, 
          modele, 
          couleur, 
          nombreDePlace: +nombreDePlace 
        };
      },
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        this.vehiclesService.createVehicle(result.value).subscribe({
          next: (vehicle: any) => {
            this.vehicle = vehicle;
            Swal.fire({
              icon: 'success',
              title: 'Véhicule ajouté!',
              text: 'Votre véhicule a été enregistré avec succès',
            });
            this.loadUser();
          },
          error: (err: any) => {
            Swal.fire({
              icon: 'error',
              title: 'Erreur',
              text: err.error?.message || 'Erreur lors de l\'ajout du véhicule',
            });
          },
        });
      }
    });
  }

  formatDate(date: string): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  formatJoinDate(date: string): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('fr-FR', {
      month: 'long',
      year: 'numeric',
    });
  }

  getUploadUrl(photo: string): string {
    return `${this.apiService.uploadsUrl}/${photo}`;
  }
}

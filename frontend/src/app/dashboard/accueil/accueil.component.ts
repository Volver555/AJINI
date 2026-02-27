import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { TripsService, CreateTripDto } from '../../services/trips.service';
import { ReservationsService } from '../../services/reservations.service';
import { ApiService } from '../../services/api.service';
import { UsersService } from '../../services/users.service';
import Swal from 'sweetalert2';
import { gsap } from 'gsap';

declare var L: any;

@Component({
  selector: 'app-accueil',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    @if (isLoading) {
      <div class="max-w-7xl mx-auto flex items-center justify-center min-h-[60vh]">
        <div class="text-center">
          <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mb-4"></div>
          <p class="text-gray-600">Chargement du tableau de bord...</p>
        </div>
      </div>
    } @else {
    <div class="max-w-7xl mx-auto space-y-6">
      <!-- Welcome Header -->
      <div class="bg-gradient-to-r from-gray-900 to-black text-white p-6 rounded-xl" #welcomeHeader>
        <div class="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 class="text-3xl font-bold mb-2" style="font-family: 'Space Grotesk', sans-serif;">
              Bienvenue{{ user?.prenom ? ', ' + user.prenom : '' }} ! 👋
            </h1>
            <p class="text-gray-200">
              @if (user?.noPermis && user?.vehicle) {
                Vous êtes conducteur - Créez des trajets et gagnez de l'argent
              } @else {
                Vous êtes passager - Recherchez et réservez des trajets facilement
              }
            </p>
          </div>
          @if (!user?.noPermis || !user?.vehicle) {
                <a routerLink="/dashboard/profil" class="bg-white text-gray-900 px-6 py-3 rounded-full font-semibold hover:bg-gray-50 transition">
              <i class="fas fa-car mr-2"></i>Devenir conducteur
            </a>
          }
        </div>
      </div>

      <!-- Dashboard Statistics -->
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div class="bg-white rounded-xl p-4 border-l-4 border-gray-900" #statCard>
          <div class="flex items-center justify-between mb-2">
            <i class="fas fa-route text-gray-900 text-2xl"></i>
            @if (user?.noPermis) {
              <span class="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">Conducteur</span>
            }
          </div>
          <div class="text-2xl font-bold text-gray-900">{{ dashboardStats.tripsCreated }}</div>
          <div class="text-xs text-gray-500">Trajets créés</div>
        </div>
        
        <div class="bg-white rounded-xl p-4 border-l-4 border-green-500">
          <div class="flex items-center justify-between mb-2">
            <i class="fas fa-user-friends text-green-500 text-2xl"></i>
          </div>
          <div class="text-2xl font-bold text-gray-900">{{ dashboardStats.tripsAsPassenger }}</div>
          <div class="text-xs text-gray-500">Réservations</div>
        </div>
        
        <div class="bg-white rounded-xl p-4 border-l-4 border-purple-500">
          <div class="flex items-center justify-between mb-2">
            <i class="fas fa-calendar-check text-purple-500 text-2xl"></i>
          </div>
          <div class="text-2xl font-bold text-gray-900">{{ dashboardStats.upcomingTrips }}</div>
          <div class="text-xs text-gray-500">À venir</div>
        </div>
        
        <div class="bg-white rounded-xl p-4 border-l-4 border-yellow-500">
          <div class="flex items-center justify-between mb-2">
            <i class="fas fa-check-circle text-yellow-500 text-2xl"></i>
          </div>
          <div class="text-2xl font-bold text-gray-900">{{ dashboardStats.completedTrips }}</div>
          <div class="text-xs text-gray-500">Complétés</div>
        </div>
        
        @if (user?.noPermis) {
          <div class="bg-white rounded-xl p-4 border-l-4 border-emerald-500">
            <div class="flex items-center justify-between mb-2">
              <i class="fas fa-coins text-emerald-500 text-2xl"></i>
            </div>
            <div class="text-2xl font-bold text-gray-900">{{ dashboardStats.totalRevenue.toFixed(0) }}</div>
            <div class="text-xs text-gray-500">MAD gagnés</div>
          </div>
        }
        
        <div class="bg-white rounded-xl p-4 border-l-4 border-red-500">
          <div class="flex items-center justify-between mb-2">
            <i class="fas fa-wallet text-red-500 text-2xl"></i>
          </div>
          <div class="text-2xl font-bold text-gray-900">{{ dashboardStats.totalSpent.toFixed(0) }}</div>
          <div class="text-xs text-gray-500">MAD dépensés</div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Left Column: Quick Actions & User Trips -->
        <div class="lg:col-span-1 space-y-6">
          <!-- Quick Actions -->
          <div class="bg-white rounded-xl p-6" #quickActions>
            <h3 class="text-xl font-bold mb-4 flex items-center gap-2">
              <i class="fas fa-bolt text-yellow-500"></i>Actions rapides
            </h3>
            <div class="space-y-3">
              <button
                routerLink="/dashboard/mes-trajets"
                class="w-full bg-gradient-to-r from-gray-900 to-black text-white p-4 rounded-full hover:from-black hover:to-gray-900 transition flex items-center justify-between"
              >
                <div class="flex items-center gap-3">
                  <i class="fas fa-route text-2xl"></i>
                  <div class="text-left">
                    <div class="font-semibold">Mes trajets</div>
                    <div class="text-xs opacity-90">Voir tous mes trajets</div>
                  </div>
                </div>
                <i class="fas fa-arrow-right"></i>
              </button>
              
              <button
                routerLink="/dashboard/messagerie"
                  class="w-full bg-gradient-to-r from-green-600 to-green-700 text-white p-4 rounded-full hover:from-green-700 hover:to-green-800 transition flex items-center justify-between"
              >
                <div class="flex items-center gap-3">
                  <i class="fas fa-envelope text-2xl"></i>
                  <div class="text-left">
                    <div class="font-semibold">Messagerie</div>
                    <div class="text-xs opacity-90">Voir mes messages</div>
                  </div>
                </div>
                <i class="fas fa-arrow-right"></i>
              </button>
              
          @if (user?.noPermis && user?.vehicle) {
                <button
                  (click)="scrollToCreateTrip()"
                  class="w-full bg-gradient-to-r from-purple-600 to-purple-700 text-white p-4 rounded-full hover:from-purple-700 hover:to-purple-800 transition flex items-center justify-between"
                >
                  <div class="flex items-center gap-3">
                    <i class="fas fa-plus-circle text-2xl"></i>
                    <div class="text-left">
                      <div class="font-semibold">Créer un trajet</div>
                      <div class="text-xs opacity-90">Offrir un trajet</div>
                    </div>
                  </div>
                  <i class="fas fa-arrow-right"></i>
                </button>
              }
            </div>
          </div>

          <!-- My Upcoming Trips (as Driver) -->
          @if (user?.noPermis) {
            @if (myUpcomingTrips.length > 0) {
            <div class="bg-white rounded-xl p-6" #quickActions>
              <h3 class="text-xl font-bold mb-4 flex items-center gap-2">
                <i class="fas fa-car text-gray-900"></i>Mes trajets à venir
              </h3>
              <div class="space-y-3">
                @for (trip of myUpcomingTrips; track trip.id) {
                  <div class="border border-gray-200 rounded-lg p-4 transition">
                    <div class="flex items-start justify-between mb-2">
                      <div class="flex-1">
                        <h4 class="font-semibold text-gray-900">{{ trip.villeDepart }} → {{ trip.villeArrive }}</h4>
                        <p class="text-sm text-gray-600">
                          <i class="fas fa-calendar mr-1"></i>{{ formatDate(trip.dateDepart) }}
                        </p>
                        <p class="text-sm text-gray-600">
                          <i class="fas fa-clock mr-1"></i>{{ trip.heureDepart }}
                        </p>
                        @if (trip.reservations && trip.reservations.length > 0) {
                          <p class="text-xs text-green-600 mt-1">
                            <i class="fas fa-user-friends mr-1"></i>{{ trip.reservations.length }} réservation(s)
                          </p>
                        }
                      </div>
                      <span class="bg-gray-100 text-gray-900 px-3 py-1.5 rounded-full text-xs font-semibold">
                        {{ trip.nombrePlace }} places
                      </span>
                    </div>
                    <div class="flex items-center justify-between mt-3">
                      <span class="text-lg font-bold text-gray-900">{{ trip.prix }} MAD</span>
                      <div class="flex gap-2">
                        <button
                          (click)="viewTripPassengers(trip.id)"
                          class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-full text-xs font-semibold"
                          title="Voir les passagers"
                        >
                          <i class="fas fa-users"></i>
                        </button>
                        <button
                          (click)="viewTrip(trip.id)"
                          class="text-gray-900 hover:text-black text-sm font-semibold px-4 py-2 rounded-full hover:bg-gray-50 transition"
                        >
                          Voir →
                        </button>
                      </div>
                    </div>
                  </div>
                }
              </div>
              <button
                routerLink="/dashboard/mes-trajets"
                class="w-full mt-4 text-center text-gray-900 hover:text-black font-semibold text-sm"
              >
                Voir tous mes trajets →
              </button>
            </div>
            } @else {
              <div class="bg-white rounded-xl p-6" #quickActions>
                <h3 class="text-xl font-bold mb-4 flex items-center gap-2">
                  <i class="fas fa-car text-gray-900"></i>Mes trajets à venir
                </h3>
                <div class="text-center py-8 text-gray-500">
                  <i class="fas fa-route text-4xl mb-4"></i>
                  <p>Vous n'avez pas encore de trajets à venir.</p>
                  <button
                    (click)="scrollToCreateTrip()"
                    class="mt-4 bg-gray-900 text-white px-8 py-3 rounded-full hover:bg-black transition font-semibold"
                  >
                    Créer votre premier trajet
                  </button>
                </div>
              </div>
            }
          }

          <!-- My Upcoming Reservations (as Passenger) -->
          @if (myUpcomingReservations.length > 0) {
            <div class="bg-white rounded-xl p-6" #quickActions>
              <h3 class="text-xl font-bold mb-4 flex items-center gap-2">
                <i class="fas fa-ticket-alt text-green-500"></i>Mes réservations
              </h3>
              <div class="space-y-3">
                @for (reservation of myUpcomingReservations; track reservation.id) {
                  <div class="border border-gray-200 rounded-lg p-4 transition">
                    <div class="flex items-start justify-between mb-2">
                      <div class="flex-1">
                        <h4 class="font-semibold text-gray-900">
                          {{ reservation.trip?.villeDepart }} → {{ reservation.trip?.villeArrive }}
                        </h4>
                        <p class="text-sm text-gray-600">
                          <i class="fas fa-calendar mr-1"></i>{{ formatDate(reservation.trip?.dateDepart) }}
                        </p>
                        <p class="text-sm text-gray-600">
                          <i class="fas fa-clock mr-1"></i>{{ reservation.trip?.heureDepart }}
                        </p>
                        <p class="text-xs text-gray-500 mt-1">
                          Conduit par {{ reservation.trip?.user?.nom }} {{ reservation.trip?.user?.prenom }}
                        </p>
                      </div>
                      <span class="bg-green-100 text-green-700 px-3 py-1.5 rounded-full text-xs font-semibold">
                        {{ reservation.statut }}
                      </span>
                    </div>
                    <div class="flex items-center justify-between mt-3">
                      <span class="text-lg font-bold text-green-600">{{ reservation.trip?.prix }} MAD</span>
                      <button
                        (click)="viewTrip(reservation.trip?.id)"
                        class="text-gray-900 hover:text-black text-sm font-semibold px-5 py-2 rounded-full hover:bg-gray-50 transition"
                      >
                        Voir → 
                      </button>
                    </div>
                  </div>
                }
              </div>
              <button
                routerLink="/dashboard/mes-trajets"
                class="w-full mt-4 text-center text-green-600 hover:text-green-800 font-semibold text-sm"
              >
                Voir toutes mes réservations →
              </button>
            </div>
          } @else {
            <div class="bg-white rounded-xl p-6" #quickActions>
              <h3 class="text-xl font-bold mb-4 flex items-center gap-2">
                <i class="fas fa-ticket-alt text-green-500"></i>Mes réservations
              </h3>
              <div class="text-center py-8 text-gray-500">
                <i class="fas fa-search text-4xl mb-4"></i>
                <p>Vous n'avez pas encore de réservations.</p>
                <p class="text-sm mt-2">Recherchez et réservez des trajets ci-dessous !</p>
              </div>
            </div>
          }
        </div>

        <!-- Right Column: Map & Search -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Search Results -->
          <div class="bg-gray-50 rounded-xl p-6" #searchResultsSection>
            <h2 class="text-2xl font-semibold mb-4 flex items-center gap-2">
              <i class="fas fa-search text-gray-900"></i>Résultats de recherche
            </h2>
            @if (searchResults.length > 0) {
              <div class="space-y-4">
                @for (group of groupedResults; track group.date) {
                  <div>
                    <h3 class="font-bold text-lg mb-2">{{ formatDate(group.date) }}</h3>
                    <div class="space-y-3">
                      @for (trip of group.trips; track trip.id) {
                        <div class="bg-white p-5 rounded-xl transition-all duration-300 border border-gray-100 hover:border-gray-300" #tripCard>
                          <div class="flex justify-between items-start gap-4">
                            <div class="flex-1">
                              <div class="flex items-center gap-3 mb-3">
                                <div class="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                  <i class="fas fa-route text-gray-900"></i>
                                </div>
                                <div>
                                  <h4 class="font-bold text-xl text-gray-900" style="font-family: 'Space Grotesk', sans-serif;">
                                    {{ trip.villeDepart }} → {{ trip.villeArrive }}
                                  </h4>
                                  <p class="text-sm text-gray-500">
                                    <i class="fas fa-clock mr-1"></i>{{ trip.heureDepart }}
                                  </p>
                                </div>
                              </div>
                              <div class="flex items-center gap-4 text-sm">
                                <span class="bg-green-100 text-green-700 px-3 py-1 rounded-full font-semibold">
                                  <i class="fas fa-user-friends mr-1"></i>{{ trip.nombrePlace }} place{{ trip.nombrePlace > 1 ? 's' : '' }}
                                </span>
                              </div>
                            </div>
                            <div class="text-right flex flex-col items-end gap-3">
                              <div>
                                <p class="text-3xl font-bold text-gray-900 mb-1">{{ trip.prix }}</p>
                                <p class="text-xs text-gray-500">MAD</p>
                              </div>
                              <div class="flex gap-2">
                                <button
                                  (click)="viewTrip(trip.id)"
                                  class="bg-gray-900 hover:bg-black text-white px-5 py-2.5 rounded-full transition-all duration-200 flex items-center gap-2 font-semibold"
                                >
                                  <i class="fas fa-eye"></i>
                                  <span class="hidden sm:inline">Détails</span>
                                </button>
                                <button
                                  (click)="reserveTrip(trip.id)"
                                  [disabled]="trip.nombrePlace === 0"
                                  class="bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-5 py-2.5 rounded-full transition-all duration-200 flex items-center gap-2 font-semibold"
                                >
                                  <i class="fas fa-check-circle"></i>
                                  <span class="hidden sm:inline">Réserver</span>
                                  <span class="sm:hidden">Réserver</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      }
                    </div>
                  </div>
                }
              </div>
            } @else {
              <div class="text-center py-8">
                <i class="fas fa-search text-gray-300 text-5xl mb-4"></i>
                <p class="text-gray-600">Aucun trajet trouvé. Utilisez le formulaire de recherche ci-dessous.</p>
              </div>
            }
          </div>

          <!-- Map Section -->
          <div class="bg-gradient-to-br from-gray-900 to-black rounded-xl overflow-hidden" #mapSection>
            <div class="p-6 pb-4">
              <h2 class="text-2xl lg:text-3xl text-white font-bold mb-2" style="font-family: 'Space Grotesk', sans-serif;">
                <i class="fas fa-map-marked-alt mr-3"></i>Carte interactive
              </h2>
              <p class="text-gray-200 text-sm">
                Carte OpenStreetMap - Cliquez sur la carte pour voir l'adresse, utilisez les boutons pour définir votre trajet
              </p>
            </div>
            <div id="map" class="rounded-lg" style="height: 500px; min-height: 400px; position: relative; margin: 0 24px 24px 24px;">
              <!-- Map Controls -->
              <div class="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
                <button
                  (click)="setPickupLocation()"
                  class="bg-white hover:bg-gray-50 text-gray-900 px-5 py-3 rounded-full font-semibold transition-all duration-200 flex items-center gap-2 border-2 border-gray-300"
                >
                  <i class="fas fa-map-marker-alt"></i>
                  <span class="hidden sm:inline">Départ</span>
                </button>
                <button
                  (click)="setDropoffLocation()"
                  class="bg-white hover:bg-green-50 text-green-700 px-5 py-3 rounded-full font-semibold transition-all duration-200 flex items-center gap-2 border-2 border-green-200"
                >
                  <i class="fas fa-flag"></i>
                  <span class="hidden sm:inline">Arrivée</span>
                </button>
                <button
                  (click)="centerMapOnUser()"
                  class="bg-white hover:bg-gray-50 text-gray-700 px-5 py-3 rounded-full font-semibold transition-all duration-200 flex items-center gap-2 border-2 border-gray-200"
                  title="Ma position"
                >
                  <i class="fas fa-crosshairs"></i>
                </button>
              </div>
            </div>
            <!-- Map Results -->
            <div id="map-results" class="px-6 pb-6"></div>
          </div>

          <!-- Recommendations -->
          @if (recommendations.length > 0) {
            <div class="bg-white rounded-xl p-6" #quickActions>
              <h2 class="text-2xl font-semibold mb-4 flex items-center gap-2">
                <i class="fas fa-star text-yellow-500"></i>Trajets Recommandés
              </h2>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                @for (trip of recommendations; track trip.id) {
                  <div class="bg-gradient-to-br from-gray-50 to-white p-4 rounded-lg transition border border-gray-200">
                    <h4 class="font-bold text-lg mb-2">{{ trip.villeDepart }} → {{ trip.villeArrive }}</h4>
                    <p class="text-gray-600 text-sm mb-2">
                      <i class="fas fa-calendar mr-1"></i>{{ formatDate(trip.dateDepart) }}
                    </p>
                    <p class="text-gray-600 text-sm mb-3">
                      <i class="fas fa-clock mr-1"></i>{{ trip.heureDepart }}
                    </p>
                    <div class="flex items-center justify-between">
                      <span class="text-gray-900 font-bold text-xl">{{ trip.prix }} MAD</span>
                      <button
                        (click)="viewTrip(trip.id)"
                        class="bg-gray-900 text-white px-5 py-2.5 rounded-full hover:bg-black transition text-sm font-semibold"
                      >
                        Voir plus →
                      </button>
                    </div>
                  </div>
                }
              </div>
            </div>
          }

          <!-- Top Destinations -->
          @if (topDestinations.length > 0) {
            <div class="bg-white rounded-xl p-6" #quickActions>
              <h2 class="text-2xl font-semibold mb-4 flex items-center gap-2">
                <i class="fas fa-trophy text-yellow-500"></i>TOP Destinations
              </h2>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                @for (dest of topDestinations; track dest.villeArrive; let i = $index) {
                  <div 
                    class="flex items-center justify-between p-4 bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-lg hover:from-gray-700 hover:to-gray-800 cursor-pointer transition"
                    (click)="selectDestination(dest.villeArrive)"
                  >
                    <div class="flex items-center gap-4">
                      <span class="text-2xl font-bold w-8 text-center">{{ i + 1 }}</span>
                      <span class="font-bold text-lg">{{ dest.villeArrive }}</span>
                    </div>
                    <span class="bg-white/20 px-3 py-1 rounded-full font-bold text-sm">
                      {{ dest.trajet_count }} trajets
                    </span>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Trip Creation Form (Sticky at bottom for drivers) -->
      @if (user?.noPermis && user?.vehicle) {
        <div id="create-trip-form" class="bg-white rounded-xl p-6 border-t-4 border-gray-900" #createTripForm>
          <h3 class="text-2xl font-bold mb-4 flex items-center gap-2">
            <i class="fas fa-plus-circle text-gray-900"></i>Créer un nouveau trajet
          </h3>
          <form [formGroup]="tripForm" (ngSubmit)="onCreateTrip()" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label class="block text-sm font-medium mb-2">Ville de départ</label>
                  <input
                    type="text"
                    formControlName="villeDepart"
                    list="cities-depart-create"
                    (input)="filterCities('depart-create', $event)"
                class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-gray-900 outline-none"
                    placeholder="Départ"
                  />
                  <datalist id="cities-depart-create">
                    @for (city of filteredDepartCities; track city.city) {
                      <option [value]="city.city"></option>
                    }
                  </datalist>
                </div>

                <div>
                  <label class="block text-sm font-medium mb-2">Ville d'arrivée</label>
                  <input
                    type="text"
                    formControlName="villeArrive"
                    list="cities-arrive-create"
                    (input)="filterCities('arrive-create', $event)"
                class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-gray-900 outline-none"
                    placeholder="Arrivée"
                  />
                  <datalist id="cities-arrive-create">
                    @for (city of filteredArriveCities; track city.city) {
                      <option [value]="city.city"></option>
                    }
                  </datalist>
                </div>

                <div>
              <label class="block text-sm font-medium mb-2">Date et heure</label>
                  <input
                    type="datetime-local"
                    formControlName="departureDateTime"
                    [min]="minDateTime"
                class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-gray-900 outline-none"
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium mb-2">Prix (MAD)</label>
                  <input
                    type="number"
                    formControlName="prix"
                    min="1"
                    step="0.01"
                class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-gray-900 outline-none"
                  />
                </div>

                <div>
              <label class="block text-sm font-medium mb-2">Places (max 5)</label>
              <div class="flex gap-2">
                  <input
                    type="number"
                    formControlName="nombrePlace"
                    min="1"
                    max="5"
                  class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-gray-900 outline-none"
                />
                <button
                  type="submit"
                  [disabled]="tripForm.invalid || isCreatingTrip"
                  class="bg-gray-900 text-white px-8 py-3 rounded-full hover:bg-black transition disabled:opacity-50 font-semibold whitespace-nowrap"
                >
                  {{ isCreatingTrip ? '...' : 'Créer' }}
                </button>
                </div>
            </div>
          </form>

          <!-- Stations -->
          <div class="mt-4">
            <label class="block text-sm font-medium mb-2">Stations (optionnel)</label>
                  <div class="flex gap-2">
                    <input
                      type="text"
                      #stationInput
                class="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-gray-900 outline-none"
                      placeholder="Ajouter une station"
                      (keyup.enter)="addStation(stationInput)"
                    />
                    <button
                      type="button"
                      (click)="addStation(stationInput)"
                      class="bg-gray-600 text-white px-5 py-2.5 rounded-full hover:bg-gray-700"
                    >
                      <i class="fas fa-plus"></i>
                    </button>
                  </div>
                  <div class="mt-2 flex flex-wrap gap-2">
                    @for (station of stations; track station) {
                      <span class="bg-gray-100 text-gray-900 px-4 py-2 rounded-full flex items-center gap-2 text-sm">
                        {{ station }}
                        <button
                          type="button"
                          (click)="removeStation(station)"
                          class="text-gray-900 hover:text-black rounded-full hover:bg-gray-200 px-1 transition"
                        >
                          ×
                        </button>
                      </span>
                    }
                  </div>
                </div>
            </div>
          }

      <!-- Search Form (always visible) -->
      <div class="bg-gradient-to-br from-gray-900 to-black rounded-xl p-6" #searchFormContainer>
        <div class="mb-4">
          <h3 class="text-white text-2xl font-bold mb-1" style="font-family: 'Space Grotesk', sans-serif;">
            <i class="fas fa-search mr-2"></i>Rechercher un trajet
          </h3>
          <p class="text-gray-200 text-sm">Trouvez le meilleur trajet pour votre destination</p>
        </div>
        <form [formGroup]="searchForm" (ngSubmit)="onSearch()" class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
            <label class="block text-white font-semibold mb-2 text-sm">
              <i class="fas fa-map-marker-alt mr-2"></i>Ville de départ
            </label>
            <div class="relative">
                <input
                  type="text"
                  formControlName="villeDepart"
                  list="cities-search-depart"
                  (input)="filterCities('search-depart', $event)"
                class="w-full px-4 py-3 pl-12 border-2 border-white/30 bg-white/90 backdrop-blur-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:bg-white transition text-gray-900 placeholder-gray-500"
                placeholder="Ex: Casablanca"
                />
              <i class="fas fa-location-dot absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-900"></i>
            </div>
                <datalist id="cities-search-depart">
                  @for (city of filteredSearchDepartCities; track city.city) {
                    <option [value]="city.city"></option>
                  }
                </datalist>
              </div>

              <div>
            <label class="block text-white font-semibold mb-2 text-sm">
              <i class="fas fa-flag mr-2"></i>Ville d'arrivée
            </label>
            <div class="relative">
                <input
                  type="text"
                  formControlName="villeArrive"
                  list="cities-search-arrive"
                  (input)="filterCities('search-arrive', $event)"
                class="w-full px-4 py-3 pl-12 border-2 border-white/30 bg-white/90 backdrop-blur-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-white focus:bg-white transition text-gray-900 placeholder-gray-500"
                placeholder="Ex: Rabat"
                />
              <i class="fas fa-map-pin absolute left-4 top-1/2 transform -translate-y-1/2 text-green-600"></i>
            </div>
                <datalist id="cities-search-arrive">
                  @for (city of filteredSearchArriveCities; track city.city) {
                    <option [value]="city.city"></option>
                  }
                </datalist>
              </div>

          <div class="flex items-end">
              <button
                type="submit"
              class="w-full bg-white text-gray-900 py-3.5 rounded-full font-bold hover:bg-gray-50 transition-all duration-200 transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
              >
              <i class="fas fa-search"></i>
              <span>Rechercher</span>
              </button>
          </div>
            </form>
                          </div>
                        </div>
                      }
  `,
})
export class AccueilComponent implements OnInit, AfterViewInit {
  @ViewChild('map') mapContainer!: ElementRef;
  @ViewChild('welcomeHeader') welcomeHeader!: ElementRef;
  @ViewChild('statCard') statCard!: ElementRef;
  @ViewChild('quickActions') quickActions!: ElementRef;
  @ViewChild('searchResultsSection') searchResultsEl!: ElementRef;
  @ViewChild('mapSection') mapSection!: ElementRef;
  @ViewChild('recommendationsSection') recommendationsSection!: ElementRef;
  @ViewChild('createTripForm') createTripForm!: ElementRef;
  @ViewChild('searchFormContainer') searchFormEl!: ElementRef;
  
  searchForm: FormGroup;
  tripForm: FormGroup;
  cities: any[] = [];
  filteredDepartCities: any[] = [];
  filteredArriveCities: any[] = [];
  filteredSearchDepartCities: any[] = [];
  filteredSearchArriveCities: any[] = [];
  searchResults: any[] = [];
  groupedResults: any[] = [];
  recommendations: any[] = [];
  topDestinations: any[] = [];
  stations: string[] = [];
  user: any = null;
  map: any = null;
  pickupMarker: any = null;
  dropoffMarker: any = null;
  routingControl: any = null;
  isCreatingTrip = false;
  minDateTime: string;
  
  dashboardStats: any = {
    tripsCreated: 0,
    tripsAsPassenger: 0,
    upcomingTrips: 0,
    completedTrips: 0,
    totalRevenue: 0,
    totalSpent: 0
  };
  
  myUpcomingTrips: any[] = [];
  myUpcomingReservations: any[] = [];
  recentTrips: any[] = [];
  
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private tripsService: TripsService,
    private reservationsService: ReservationsService,
    private apiService: ApiService,
    private usersService: UsersService,
    private router: Router,
    private route: ActivatedRoute,
  ) {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30); // Add 30 min buffer
    this.minDateTime = now.toISOString().slice(0, 16);

    this.searchForm = this.fb.group({
      villeDepart: [''],
      villeArrive: [''],
    });

    this.tripForm = this.fb.group({
      villeDepart: ['', Validators.required],
      villeArrive: ['', Validators.required],
      departureDateTime: ['', Validators.required],
      prix: ['', [Validators.required, Validators.min(1)]],
      nombrePlace: ['', [Validators.required, Validators.min(1), Validators.max(5)]],
    });
  }

  ngOnInit(): void {
    this.isLoading = true;
    this.loadCities();
    this.loadUser();
    this.loadDashboardData();
    this.loadRecommendations();
    this.loadTopDestinations();

    this.route.queryParams.subscribe(params => {
      if (params['villeDepart'] || params['villeArrive']) {
        this.searchForm.patchValue({
          villeDepart: params['villeDepart'] || '',
          villeArrive: params['villeArrive'] || '',
        });
        this.onSearch();
      }
    });
  }

  loadDashboardData(): void {
    this.tripsService.getMyTrips().subscribe({
      next: (trips: any) => {
        if (!trips) trips = [];
        const now = new Date();
        
        trips.forEach((trip: any) => {
          this.tripsService.getTripReservations(trip.id).subscribe({
            next: (reservations: any) => {
              trip.reservations = reservations || [];
            },
            error: () => {
              trip.reservations = [];
            }
          });
        });
        
        this.myUpcomingTrips = trips.filter((trip: any) => {
          if (!trip.dateDepart || !trip.heureDepart) return false;
          try {
            const tripDate = new Date(trip.dateDepart + 'T' + trip.heureDepart);
            return tripDate > now && !isNaN(tripDate.getTime());
          } catch {
            return false;
          }
        }).slice(0, 5);
        
        this.recentTrips = trips
          .filter((trip: any) => {
            if (!trip.dateDepart || !trip.heureDepart) return false;
            try {
              const tripDate = new Date(trip.dateDepart + 'T' + trip.heureDepart);
              return tripDate <= now && !isNaN(tripDate.getTime());
            } catch {
              return false;
            }
          })
          .sort((a: any, b: any) => {
            try {
              return new Date(b.dateDepart).getTime() - new Date(a.dateDepart).getTime();
            } catch {
              return 0;
            }
          })
          .slice(0, 3);
        
        this.dashboardStats.tripsCreated = trips.length;
        this.dashboardStats.upcomingTrips = this.myUpcomingTrips.length;
        this.dashboardStats.completedTrips = this.recentTrips.length;
        
        this.dashboardStats.totalRevenue = trips.reduce((sum: number, trip: any) => {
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
      },
      error: (err: any) => {
        console.error('Error loading trips:', err);
        this.myUpcomingTrips = [];
        this.recentTrips = [];
      }
    });
    
    this.reservationsService.getMyReservations().subscribe({
      next: (reservations: any) => {
        if (!reservations) reservations = [];
        const now = new Date();
        this.myUpcomingReservations = reservations
          .filter((res: any) => {
            if (!res.trip || !res.trip.dateDepart || !res.trip.heureDepart) return false;
            try {
              const tripDate = new Date(res.trip.dateDepart + 'T' + res.trip.heureDepart);
              return tripDate > now && res.statut === 'Réservé' && !isNaN(tripDate.getTime());
            } catch {
              return false;
            }
          })
          .slice(0, 5);
        
        this.dashboardStats.tripsAsPassenger = reservations.length;
        
        this.dashboardStats.totalSpent = reservations.reduce((sum: number, res: any) => {
          if (!res.trip || !res.trip.dateDepart || !res.trip.heureDepart || !res.trip.prix) return sum;
          try {
            const tripDate = new Date(res.trip.dateDepart + 'T' + res.trip.heureDepart);
            if (tripDate <= now && res.statut === 'Réservé') {
              return sum + res.trip.prix;
            }
          } catch {}
          return sum;
        }, 0);
        
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('Error loading reservations:', err);
        this.myUpcomingReservations = [];
        this.isLoading = false;
      }
    });
  }

  ngAfterViewInit(): void {
    this.initMap();
    this.initAnimations();
  }

  initAnimations(): void {
    setTimeout(() => {
      if (this.welcomeHeader?.nativeElement) {
        gsap.from(this.welcomeHeader.nativeElement, {
          opacity: 0,
          y: -20,
          duration: 0.6,
          ease: 'power2.out'
        });
      }

      const statCards = document.querySelectorAll('[class*="border-l-4 border-"]');
      if (statCards.length > 0) {
        gsap.from(statCards, {
          opacity: 0,
          scale: 0.9,
          duration: 0.5,
          stagger: 0.1,
          ease: 'back.out(1.2)'
        });
      }

      if (this.quickActions?.nativeElement) {
        gsap.from(this.quickActions.nativeElement, {
          opacity: 0,
          x: -30,
          duration: 0.6,
          delay: 0.2,
          ease: 'power2.out'
        });
      }

      if (this.searchResultsEl?.nativeElement) {
        gsap.from(this.searchResultsEl.nativeElement, {
          opacity: 0,
          y: 20,
          duration: 0.6,
          delay: 0.3,
          ease: 'power2.out'
        });
      }

      if (this.mapSection?.nativeElement) {
        gsap.from(this.mapSection.nativeElement, {
          opacity: 0,
          scale: 0.95,
          duration: 0.7,
          delay: 0.4,
          ease: 'power2.out'
        });
      }

      if (this.createTripForm?.nativeElement) {
        gsap.from(this.createTripForm.nativeElement, {
          opacity: 0,
          y: 20,
          duration: 0.6,
          delay: 0.5,
          ease: 'power2.out'
        });
      }

      if (this.searchFormEl?.nativeElement) {
        gsap.from(this.searchFormEl.nativeElement, {
          opacity: 0,
          y: 20,
          duration: 0.6,
          delay: 0.6,
          ease: 'power2.out'
        });
      }

      const cards = document.querySelectorAll('[class*="rounded-xl"]:not(#map), [class*="rounded-lg"]:not(#map)');
      cards.forEach((card: any) => {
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

      const tripCards = document.querySelectorAll('[class*="border border-gray"]');
      if (tripCards.length > 0) {
        gsap.from(tripCards, {
          opacity: 0,
          y: 10,
          duration: 0.4,
          stagger: 0.05,
          ease: 'power1.out'
        });
      }
    }, 150);
  }

  initMap(): void {
    setTimeout(() => {
      const mapElement = document.getElementById('map');
      if (!mapElement) {
        console.error('Map element not found');
        setTimeout(() => this.initMap(), 500);
        return;
      }

      if (typeof L !== 'undefined' && L.map) {
        try {
          this.map = L.map('map', {
            zoomControl: true,
            scrollWheelZoom: true,
            doubleClickZoom: true,
            boxZoom: true,
            keyboard: true,
            dragging: true,
            touchZoom: true
          }).setView([33.5731, -7.5898], 7);
          
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors',
            maxZoom: 19,
            minZoom: 3,
            tileSize: 256,
            zoomOffset: 0,
            subdomains: ['a', 'b', 'c']
          }).addTo(this.map);

          this.map.on('click', (e: any) => {
            this.reverseGeocode(e.latlng);
          });
          
          this.map.locate({ 
            setView: false, 
            maxZoom: 16,
            watch: false,
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
          });
          
      this.map.on('locationfound', (e: any) => {
            const radius = e.accuracy / 2;
            
            L.circle(e.latlng, radius, {
              color: '#3b82f6',
              fillColor: '#3b82f6',
              fillOpacity: 0.2,
              weight: 2
            }).addTo(this.map);
            
            L.marker(e.latlng, {
              icon: L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
              })
            })
            .addTo(this.map)
            .bindPopup('<b>Votre position actuelle</b><br>Précision: ±' + Math.round(radius) + ' mètres')
            .openPopup();
            
            this.map.flyTo(e.latlng, 13, {
              animate: true,
              duration: 1.5
            });
          });
          
          this.map.on('locationerror', (e: any) => {
            console.log('Location error:', e.message);
          });
        } catch (error) {
          console.error('Error initializing map:', error);
        }
      } else {
        console.error('Leaflet (L) is not loaded. Make sure Leaflet CSS and JS are included.');
        setTimeout(() => this.initMap(), 1000);
      }
    }, 100);
  }
  
  centerMapOnUser(): void {
    if (!this.map) return;
    this.map.locate({ setView: true, maxZoom: 13 });
  }

  setPickupLocation(): void {
    if (!this.map || typeof L === 'undefined') return;
    const center = this.map.getCenter();
    
    const pickupIcon = L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });
    
    if (this.pickupMarker) {
      this.pickupMarker.setLatLng(center);
    } else {
      this.pickupMarker = L.marker(center, { 
        draggable: true,
        icon: pickupIcon
      })
      .addTo(this.map)
      .bindPopup('<b>Point de départ</b>')
      .openPopup();
      
      this.pickupMarker.on('dragend', () => {
        this.updateRoute();
      });
    }
    this.updateRoute();
  }

  setDropoffLocation(): void {
    if (!this.map || typeof L === 'undefined') return;
    const center = this.map.getCenter();
    
    const dropoffIcon = L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });
    
    if (this.dropoffMarker) {
      this.dropoffMarker.setLatLng(center);
    } else {
      this.dropoffMarker = L.marker(center, { 
        draggable: true, 
        icon: dropoffIcon 
      })
      .addTo(this.map)
      .bindPopup('<b>Destination</b>')
      .openPopup();
      
      this.dropoffMarker.on('dragend', () => {
        this.updateRoute();
      });
    }
    this.updateRoute();
  }

  geocodeCity(cityName: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cityName + ', Morocco')}&limit=1&accept-language=fr`;
      
      fetch(url, {
        headers: {
          'User-Agent': 'AJINI-Covoiturage-App' // Required by Nominatim
        }
      })
      .then(response => response.json())
      .then(data => {
        if (data && data.length > 0) {
          resolve({
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon),
            display_name: data[0].display_name
          });
        } else {
          reject(new Error('City not found'));
        }
      })
      .catch(error => reject(error));
    });
  }

  reverseGeocode(latlng: any): void {
    if (!latlng || !this.map) return;
    
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latlng.lat}&lon=${latlng.lng}&zoom=18&addressdetails=1&accept-language=fr`;
    
    fetch(url, {
      headers: {
        'User-Agent': 'AJINI-Covoiturage-App' // Required by Nominatim
      }
    })
    .then(response => response.json())
    .then(data => {
      if (data && data.address && this.map) {
        const city = data.address.city || data.address.town || data.address.village || data.address.municipality || '';
        const address = data.display_name || '';
        
        L.popup()
          .setLatLng(latlng)
          .setContent(`
            <div class="text-sm">
              <b>${city || 'Emplacement'}</b><br/>
              <span class="text-gray-600">${address}</span>
            </div>
          `)
          .openOn(this.map);
      }
    })
    .catch(error => {
      console.error('Reverse geocoding error:', error);
    });
  }

  updateRoute(): void {
    if (!this.map || !this.pickupMarker || !this.dropoffMarker) return;

    if (this.routingControl && this.map) {
      this.map.removeControl(this.routingControl);
      this.routingControl = null;
    }

    if (typeof (L as any).Routing !== 'undefined' && this.map && this.pickupMarker && this.dropoffMarker) {
      this.routingControl = (L as any).Routing.control({
        router: (L as any).Routing.osrmv1({
          serviceUrl: 'https://router.project-osrm.org/route/v1', // Free OSRM service - uses OpenStreetMap data
          profile: 'driving', // driving, walking, cycling
          useHints: false,
        }),
        waypoints: [
          this.pickupMarker.getLatLng(),
          this.dropoffMarker.getLatLng()
        ],
        routeWhileDragging: true,
        show: false,
        lineOptions: {
          styles: [
            { color: '#3b82f6', opacity: 0.8, weight: 6 },
          ],
          extendToWaypoints: true,
          missingRouteTolerance: 0,
        },
        addWaypoints: false,
        draggableWaypoints: false,
        fitSelectedRoutes: true,
        showAlternatives: false,
      }).addTo(this.map);

      if (this.routingControl) {
      this.routingControl.on('routesfound', (e: any) => {
        const routes = e.routes;
          if (routes && routes.length > 0) {
        const summary = routes[0].summary;
        const distance = summary.totalDistance / 1000;
            const price = Math.max(10, distance * 0.8); // Minimum 10 MAD, 0.8 MAD per km
            const timeHours = Math.floor(summary.totalTime / 3600);
            const timeMinutes = Math.floor((summary.totalTime % 3600) / 60);

        const resultsDiv = document.getElementById('map-results');
        if (resultsDiv) {
          resultsDiv.innerHTML = `
                <div class="bg-white/95 backdrop-blur-sm rounded-xl p-4 border-2 border-gray-200">
                  <div class="flex items-center gap-3 mb-2">
                    <i class="fas fa-route text-gray-900 text-xl"></i>
                    <h3 class="font-bold text-gray-900 text-lg">Informations du trajet</h3>
                  </div>
                  <div class="space-y-3">
                    <div class="flex items-center gap-3">
                      <div class="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                        <i class="fas fa-road text-gray-900"></i>
                      </div>
                      <div>
                        <p class="text-sm text-gray-500">Distance</p>
                        <p class="font-bold text-xl text-gray-900">${distance.toFixed(1)} km</p>
                      </div>
                    </div>
                    <div class="flex items-center gap-3">
                      <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <i class="fas fa-coins text-green-600"></i>
                      </div>
                      <div>
                        <p class="text-sm text-gray-500">Prix suggéré</p>
                        <p class="font-bold text-xl text-green-600">${price.toFixed(0)} MAD</p>
                      </div>
                    </div>
                    <div class="flex items-center gap-3">
                      <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <i class="fas fa-clock text-purple-600"></i>
                      </div>
                      <div>
                        <p class="text-sm text-gray-500">Temps estimé</p>
                        <p class="font-bold text-xl text-gray-900">${timeHours > 0 ? timeHours + 'h ' : ''}${timeMinutes}min</p>
                      </div>
                    </div>
                  </div>
                </div>
              `;
            }
          }
        });
        
        this.routingControl.on('routingerror', (e: any) => {
          console.error('Routing error:', e);
          const resultsDiv = document.getElementById('map-results');
          if (resultsDiv) {
            resultsDiv.innerHTML = `
              <div class="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4">
                <p class="text-yellow-800">
                  <i class="fas fa-exclamation-triangle mr-2"></i>
                  Impossible de calculer l'itinéraire avec OpenStreetMap. 
                  Veuillez sélectionner des points plus éloignés ou vérifier votre connexion.
                </p>
              </div>
            `;
          }
        });
      }
    }
  }

  loadCities(): void {
    this.apiService.get<any[]>('assets/cities.json').subscribe({
      next: (data: any) => {
        if (data) {
        this.cities = data;
        this.filteredDepartCities = data.slice(0, 100);
        this.filteredArriveCities = data.slice(0, 100);
        this.filteredSearchDepartCities = data.slice(0, 100);
        this.filteredSearchArriveCities = data.slice(0, 100);
        }
      },
    });
  }

  filterCities(type: string, event: Event): void {
    const target = event.target as HTMLInputElement;
    if (!target || !this.cities) return;
    const value = target.value.toLowerCase();
    const filtered = this.cities.filter((city: any) =>
      city.city.toLowerCase().includes(value)
    ).slice(0, 50);

    if (type.includes('depart')) {
      if (type.includes('create')) {
        this.filteredDepartCities = filtered;
      } else {
        this.filteredSearchDepartCities = filtered;
      }
    } else {
      if (type.includes('create')) {
        this.filteredArriveCities = filtered;
      } else {
        this.filteredSearchArriveCities = filtered;
      }
    }
  }

  loadUser(): void {
    this.usersService.getCurrentUser().subscribe({
      next: (user: any) => {
        this.user = user;
        console.log('User loaded:', user);
      },
      error: (err: any) => {
        console.error('Error loading user:', err);
        this.user = null;
      }
    });
  }

  onSearch(): void {
    const searchData = this.searchForm.value;
    if (!searchData.villeDepart) {
      Swal.fire({
        icon: 'warning',
        title: 'Ville de départ requise',
        text: 'Veuillez sélectionner une ville de départ',
      });
      return;
    }

    this.tripsService.searchTrips(searchData).subscribe({
      next: (trips: any) => {
        this.searchResults = trips || [];
        this.groupResultsByDate();
      },
      error: () => {
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Erreur lors de la recherche',
        });
      },
    });
  }

  groupResultsByDate(): void {
    const grouped: any = {};
    if (!this.searchResults) return;
    this.searchResults.forEach((trip: any) => {
      const date = trip.dateDepart;
      if (!grouped[date]) {
        grouped[date] = [];
      }
      grouped[date].push(trip);
    });

    this.groupedResults = Object.keys(grouped).map(date => ({
      date,
      trips: grouped[date],
    })).sort((a, b) => a.date.localeCompare(b.date));
  }

  onCreateTrip(): void {
    if (this.tripForm && this.tripForm.valid) {
      this.isCreatingTrip = true;
      const formValue = this.tripForm.value;
      const [datePart, timePart] = formValue.departureDateTime.split('T');

      const tripData: CreateTripDto = {
        villeDepart: formValue.villeDepart,
        villeArrive: formValue.villeArrive,
        dateDepart: formValue.departureDateTime,
        heureDepart: timePart,
        prix: formValue.prix,
        nombrePlace: formValue.nombrePlace,
        stations: this.stations,
      };

      this.tripsService.createTrip(tripData).subscribe({
        next: () => {
          this.isCreatingTrip = false;
          Swal.fire({
            icon: 'success',
            title: 'Trajet créé!',
            text: 'Votre trajet a été créé avec succès',
          });
          this.tripForm.reset();
          this.stations = [];
          // Refresh dashboard data and search results
          this.loadDashboardData();
          this.onSearch(); // Refresh results
        },
        error: (error: any) => {
          this.isCreatingTrip = false;
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: error.error?.message || 'Erreur lors de la création du trajet',
          });
        },
      });
    }
  }

  addStation(input: any): void {
    const value = input.value.trim();
    if (value && this.stations && !this.stations.includes(value)) {
      this.stations.push(value);
      input.value = '';
    }
  }

  removeStation(station: string): void {
    if (this.stations) {
      this.stations = this.stations.filter((s: string) => s !== station);
    }
  }

  reserveTrip(tripId: number): void {
    Swal.fire({
      title: 'Réserver ce trajet?',
      text: 'Vous allez réserver une place pour ce trajet',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Oui, réserver',
      cancelButtonText: 'Annuler',
    }).then((result) => {
      if (result.isConfirmed) {
        this.reservationsService.createReservation(tripId).subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Réservation réussie!',
              text: 'Votre réservation a été effectuée avec succès',
            });
            this.onSearch();
          },
          error: (error: any) => {
            Swal.fire({
              icon: 'error',
              title: 'Erreur',
              text: error.error?.message || 'Erreur lors de la réservation',
            });
          },
        });
      }
    });
  }

  viewTrip(id: number): void {
    if (this.router) {
    this.router.navigate(['/dashboard/trajet', id]);
    }
  }

  viewTripPassengers(tripId: number): void {
    this.tripsService.getTripReservations(tripId).subscribe({
      next: (reservations: any) => {
        if (!reservations || reservations.length === 0) {
          Swal.fire({
            icon: 'info',
            title: 'Aucune réservation',
            text: 'Aucun passager n\'a encore réservé ce trajet',
          });
          return;
        }

        const reservationsList = reservations.map((res: any, index: number) => {
          const statusClass = res.statut === 'Réservé' ? 'bg-yellow-100 text-yellow-700' : 
                             res.statut === 'Annulé' ? 'bg-red-100 text-red-700' : 
                             'bg-gray-100 text-gray-700';
          const actionButtons = res.statut === 'Réservé' ? `
            <div class="flex gap-2 mt-2">
              <button onclick="window.acceptReservation(${res.id}, ${tripId})" class="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-full text-sm font-semibold flex-1">
                Accepter
              </button>
              <button onclick="window.rejectReservation(${res.id}, ${tripId})" class="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-full text-sm font-semibold flex-1">
                Refuser
              </button>
            </div>
          ` : '';
          
          const phoneInfo = res.user?.telephone ? `
            <p class="text-xs text-gray-500"><i class="fas fa-phone mr-1"></i>${res.user.telephone}</p>
          ` : '';
          
          return `
            <div class="border-b pb-3 mb-3 ${index < reservations.length - 1 ? '' : 'border-b-0 mb-0 pb-0'}">
              <div class="flex items-center justify-between">
                <div class="flex-1">
                  <p class="font-semibold text-gray-900">${res.user?.nom || ''} ${res.user?.prenom || ''}</p>
                  <p class="text-sm text-gray-600">${res.user?.email || ''}</p>
                  ${phoneInfo}
                </div>
                <span class="px-3 py-1 rounded-full text-xs font-semibold ${statusClass}">${res.statut}</span>
              </div>
              ${actionButtons}
            </div>
          `;
        }).join('');

        Swal.fire({
          title: 'Passagers du trajet',
          html: `
            <div class="text-left max-h-96 overflow-y-auto">
              ${reservationsList}
            </div>
          `,
          width: '600px',
          showConfirmButton: true,
          confirmButtonText: 'Fermer',
        });

        (window as any).acceptReservation = (reservationId: number, tripId: number) => {
          this.acceptReservation(reservationId, tripId);
        };
        (window as any).rejectReservation = (reservationId: number, tripId: number) => {
          this.rejectReservation(reservationId, tripId);
        };
      },
      error: () => {
        Swal.fire({
          icon: 'error',
          title: 'Erreur',
          text: 'Impossible de charger les réservations',
        });
      }
    });
  }

  acceptReservation(reservationId: number, tripId: number): void {
    Swal.fire({
      icon: 'success',
      title: 'Réservation acceptée!',
      text: 'Le passager peut maintenant voyager avec vous',
      timer: 2000,
      showConfirmButton: false,
    });
    this.viewTripPassengers(tripId);
    this.loadDashboardData();
  }

  rejectReservation(reservationId: number, tripId: number): void {
    Swal.fire({
      title: 'Refuser cette réservation?',
      text: 'Le passager sera notifié du refus et la place sera libérée',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, refuser',
      cancelButtonText: 'Annuler',
    }).then((result) => {
      if (result.isConfirmed) {
        this.reservationsService.updateReservationStatus(reservationId, 'Annulé').subscribe({
          next: () => {
            Swal.fire({
              icon: 'success',
              title: 'Réservation refusée',
              text: 'La place a été libérée',
              timer: 1500,
              showConfirmButton: false,
            });
            this.viewTripPassengers(tripId);
            this.loadDashboardData();
          },
          error: (error: any) => {
            Swal.fire({
              icon: 'error',
              title: 'Erreur',
              text: error.error?.message || 'Impossible de refuser la réservation',
            });
          }
        });
      }
    });
  }
  
  scrollToCreateTrip(): void {
    const element = document.getElementById('create-trip-form');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  loadRecommendations(): void {
    this.tripsService.getRecommendations().subscribe({
      next: (trips: any) => {
        this.recommendations = trips || [];
      },
    });
  }

  loadTopDestinations(): void {
    this.tripsService.getTopDestinations().subscribe({
      next: (destinations: any) => {
        this.topDestinations = destinations || [];
      },
    });
  }

  selectDestination(city: string): void {
    if (this.searchForm) {
    this.searchForm.patchValue({ villeArrive: city });
    this.onSearch();
    }
  }

  formatDate(date: string): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
}

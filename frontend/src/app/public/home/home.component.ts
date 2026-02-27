import { Component, OnInit, HostListener, AfterViewInit, ElementRef, ViewChild, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TripsService } from '../../services/trips.service';
import { ApiService } from '../../services/api.service';
import { ContactService } from '../../services/contact.service';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PlaneGeometry } from 'three';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    
    <!-- Enhanced Pill-Shaped Header -->
    <header class="fixed top-4 left-0 right-0 z-50 pointer-events-none" style="padding: 0 1rem;">
      <nav class="bg-white rounded-full px-4 md:px-8 py-3 md:py-4 max-w-7xl mx-auto pointer-events-auto" style="border-radius: 9999px;">
        <div class="flex items-center justify-between">
          <a routerLink="/" class="flex items-center gap-2">
            <span class="brand-logo text-2xl md:text-3xl font-bold text-gray-900 tracking-tight" style="font-family: 'Space Grotesk', sans-serif; letter-spacing: -0.5px;">AJINI</span>
            <span class="hidden sm:inline-block text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-semibold">{{ stats.users || 0 }}+ membres</span>
          </a>
          <ul class="hidden lg:flex gap-4 md:gap-6">
            <li><a href="#recherche" class="text-gray-700 font-semibold hover:text-blue-600 transition px-3 py-2 rounded-full hover:bg-gray-100">Accueil</a></li>
            <li><a href="#comment-ca-marche" class="text-gray-700 font-semibold hover:text-blue-600 transition px-3 py-2 rounded-full hover:bg-gray-100">Comment ça marche</a></li>
            <li><a href="#temoignages" class="text-gray-700 font-semibold hover:text-blue-600 transition px-3 py-2 rounded-full hover:bg-gray-100">Témoignages</a></li>
            <li><a href="#contact" class="text-gray-700 font-semibold hover:text-blue-600 transition px-3 py-2 rounded-full hover:bg-gray-100">Contact</a></li>
          </ul>
          <div class="flex gap-2 md:gap-3">
            <button 
              (click)="toggleMobileMenu()" 
              class="lg:hidden bg-gray-100 text-gray-700 p-2 rounded-full hover:bg-gray-200 transition"
              aria-label="Menu">
              <i class="fas" [class.fa-bars]="!mobileMenuOpen" [class.fa-times]="mobileMenuOpen"></i>
            </button>
            @if (!authService.isAuthenticated()) {
              <button (click)="router.navigate(['/auth/register'])" class="hidden sm:block bg-blue-600 text-white px-3 md:px-4 py-2 rounded-full hover:bg-blue-700 transition text-xs md:text-sm font-semibold">
                <span class="hidden md:inline">Inscription gratuite</span>
                <span class="md:hidden">Inscription</span>
              </button>
            }
            <button (click)="navigateToLogin()" class="bg-gray-100 text-gray-700 px-3 md:px-4 py-2 rounded-full hover:bg-gray-200 transition text-xs md:text-sm font-semibold">
              <span class="hidden md:inline">{{ authService.isAuthenticated() ? 'Tableau de bord' : 'Connexion' }}</span>
              <span class="md:hidden">{{ authService.isAuthenticated() ? 'Dashboard' : 'Connexion' }}</span>
            </button>
          </div>
        </div>
        <!-- Mobile Menu -->
        @if (mobileMenuOpen) {
          <div class="lg:hidden mt-4 pt-4 border-t border-gray-200">
            <ul class="flex flex-col gap-2">
              <li><a href="#recherche" (click)="closeMobileMenu()" class="block text-gray-700 font-semibold hover:text-blue-600 transition px-3 py-2 rounded-full hover:bg-gray-100">Accueil</a></li>
              <li><a href="#comment-ca-marche" (click)="closeMobileMenu()" class="block text-gray-700 font-semibold hover:text-blue-600 transition px-3 py-2 rounded-full hover:bg-gray-100">Comment ça marche</a></li>
              <li><a href="#temoignages" (click)="closeMobileMenu()" class="block text-gray-700 font-semibold hover:text-blue-600 transition px-3 py-2 rounded-full hover:bg-gray-100">Témoignages</a></li>
              <li><a href="#contact" (click)="closeMobileMenu()" class="block text-gray-700 font-semibold hover:text-blue-600 transition px-3 py-2 rounded-full hover:bg-gray-100">Contact</a></li>
              @if (!authService.isAuthenticated()) {
                <li><button (click)="router.navigate(['/auth/register']); closeMobileMenu()" class="w-full text-left bg-blue-600 text-white px-3 py-2 rounded-full hover:bg-blue-700 transition text-sm font-semibold">Inscription gratuite</button></li>
              }
            </ul>
          </div>
        }
      </nav>
    </header>

    <!-- Enhanced Hero Section with 3D Car -->
    <section id="recherche" class="hero-section relative min-h-screen flex items-center justify-center px-4 pt-24 md:pt-20 overflow-hidden">
      <!-- Three.js Canvas Container -->
      <div #threeContainer id="threeContainer" class="absolute inset-0 w-full h-full z-0"></div>
      
      <!-- No gradient overlay -->
      
      <!-- Trust Badges -->
      <div class="absolute top-20 md:top-24 left-2 right-2 md:left-4 md:right-4 z-20 max-w-7xl mx-auto">
        <div class="flex flex-wrap gap-2 md:gap-4 justify-center">
          <div class="hero-badge bg-white px-3 md:px-4 py-1.5 md:py-2 rounded-full flex items-center gap-2">
            <i class="fas fa-shield-check text-green-600 text-xs md:text-sm"></i>
            <span class="text-xs md:text-sm font-semibold">Profils vérifiés</span>
          </div>
          <div class="hero-badge bg-white px-3 md:px-4 py-1.5 md:py-2 rounded-full flex items-center gap-2">
            <i class="fas fa-star text-yellow-500 text-xs md:text-sm"></i>
            <span class="text-xs md:text-sm font-semibold">4.8/5 satisfaction</span>
          </div>
          <div class="hero-badge bg-white px-3 md:px-4 py-1.5 md:py-2 rounded-full flex items-center gap-2">
            <i class="fas fa-users text-blue-600 text-xs md:text-sm"></i>
            <span class="text-xs md:text-sm font-semibold">Rejoignez {{ stats.users || 0 }}+ voyageurs</span>
          </div>
        </div>
      </div>

      <div class="relative z-20 max-w-7xl mx-auto w-full text-center px-2 md:px-4">
        <h1 class="hero-title text-white text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold mb-3 md:mb-4 leading-tight px-2" style="font-family: 'Space Grotesk', sans-serif; font-weight: 700;">
          Économisez jusqu'à <span class="text-yellow-400">70%</span> sur vos trajets
        </h1>
        <p class="hero-subtitle text-white text-base sm:text-lg md:text-xl lg:text-2xl mb-2 opacity-90 px-2" style="font-family: 'Inter', sans-serif;">Trouvez Votre <span class="animated-text text-yellow-400 font-bold">{{ animatedText }}</span></p>
        <p class="text-white text-sm sm:text-base md:text-lg mb-6 md:mb-8 opacity-80 px-2">Voyagez en toute sécurité avec des conducteurs vérifiés</p>
        
        <form [formGroup]="searchForm" (ngSubmit)="onSearch()" 
              class="hero-form bg-white p-4 md:p-6 rounded-2xl max-w-5xl mx-auto mt-4 md:mt-8">
          <div class="grid grid-cols-1 md:grid-cols-5 gap-3 md:gap-4">
            <div class="relative">
              <i class="fas fa-map-marker-alt absolute left-3 top-4 text-gray-400"></i>
              <input type="text" formControlName="villeDepart" list="cities-depart"
                (input)="filterCities('depart', $event)"
                class="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Ville de départ" required />
              <datalist id="cities-depart">
                @for (city of filteredDepartCities; track city.city) {
                  <option [value]="city.city"></option>
                }
              </datalist>
            </div>

            <div class="relative">
              <i class="fas fa-flag-checkered absolute left-3 top-4 text-gray-400"></i>
              <input type="text" formControlName="villeArrive" list="cities-arrive"
                (input)="filterCities('arrive', $event)"
                class="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Destination" />
              <datalist id="cities-arrive">
                @for (city of filteredArriveCities; track city.city) {
                  <option [value]="city.city"></option>
                }
              </datalist>
            </div>

            <div class="relative">
              <i class="fas fa-calendar absolute left-3 top-4 text-gray-400"></i>
              <input type="date" formControlName="date" [min]="minDate" [value]="minDate"
                class="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
            </div>

            <div class="relative">
              <i class="fas fa-users absolute left-3 top-4 text-gray-400"></i>
              <select formControlName="passengers" class="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none">
                <option value="">Passagers</option>
                @for (num of [1,2,3,4]; track num) {
                  <option [value]="num">{{ num }} passager{{ num > 1 ? 's' : '' }}</option>
                }
              </select>
            </div>

            <button type="submit" [disabled]="searchForm.invalid"
              class="bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition disabled:opacity-50">
              <i class="fas fa-search mr-2"></i>Rechercher
            </button>
          </div>
        </form>

        <!-- Hero CTAs -->
        <div class="flex flex-wrap gap-4 justify-center mt-6">
          <button (click)="router.navigate(['/auth/register'])" class="bg-white text-blue-600 px-6 py-3 rounded-lg font-bold hover:bg-gray-100 transition">
            <i class="fas fa-user-plus mr-2"></i>Créer un compte gratuit
          </button>
          <button (click)="scrollToSection('devenir-conducteur')" class="bg-yellow-400 text-gray-900 px-6 py-3 rounded-lg font-bold hover:bg-yellow-500 transition">
            <i class="fas fa-car mr-2"></i>Devenir conducteur
          </button>
        </div>
      </div>
    </section>

    <!-- How It Works Section -->
    <section id="comment-ca-marche" class="py-12 md:py-20 bg-white">
      <div class="max-w-7xl mx-auto px-4">
        <div class="text-center mb-12 md:mb-16">
          <h2 class="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 md:mb-4">Comment ça marche ?</h2>
          <p class="text-base sm:text-lg md:text-xl text-gray-600">Voyagez en 3 étapes simples</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          <div class="how-it-works-card text-center p-6 md:p-8 rounded-2xl bg-blue-50 transition">
            <div class="w-16 h-16 md:w-20 md:h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6 text-white text-2xl md:text-3xl font-bold">1</div>
            <img src="https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=400&q=80" alt="Search" class="w-full h-40 md:h-48 object-cover rounded-lg mb-4" />
            <h3 class="text-xl md:text-2xl font-bold mb-3 md:mb-4">Recherchez votre trajet</h3>
            <p class="text-gray-600">Trouvez le trajet parfait parmi des milliers d'options disponibles dans tout le Maroc.</p>
          </div>
          <div class="how-it-works-card text-center p-6 md:p-8 rounded-2xl bg-purple-50 transition">
            <div class="w-16 h-16 md:w-20 md:h-20 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6 text-white text-2xl md:text-3xl font-bold">2</div>
            <img src="https://images.unsplash.com/photo-1556740758-90de374c12ad?w=400&q=80" alt="Book" class="w-full h-40 md:h-48 object-cover rounded-lg mb-4" />
            <h3 class="text-xl md:text-2xl font-bold mb-3 md:mb-4">Réservez en un clic</h3>
            <p class="text-gray-600">Choisissez votre place et réservez instantanément. Paiement sécurisé et confirmation immédiate.</p>
          </div>
          <div class="how-it-works-card text-center p-6 md:p-8 rounded-2xl bg-orange-50 transition">
            <div class="w-16 h-16 md:w-20 md:h-20 bg-orange-600 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6 text-white text-2xl md:text-3xl font-bold">3</div>
            <img src="https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=400&q=80" alt="Travel" class="w-full h-40 md:h-48 object-cover rounded-lg mb-4" />
            <h3 class="text-xl md:text-2xl font-bold mb-3 md:mb-4">Voyagez en toute sécurité</h3>
            <p class="text-gray-600">Rencontrez votre conducteur vérifié et profitez d'un voyage confortable et économique.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Latest Trips -->
    <section class="py-12 md:py-16 bg-gray-50">
      <div class="max-w-7xl mx-auto px-4">
        <div class="text-center mb-10 md:mb-12">
          <h2 class="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 md:mb-4">Les derniers trajets disponibles</h2>
          <p class="text-base sm:text-lg md:text-xl text-gray-600">{{ latestTrips.length }} trajets disponibles aujourd'hui</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (trip of latestTrips; track trip.id) {
            <div class="trip-card bg-white rounded-xl overflow-hidden transition transform hover:-translate-y-2">
              <div class="h-48 relative overflow-hidden bg-gray-200">
                <img [src]="getCityImage(trip.villeDepart)" 
                     [alt]="trip.villeDepart" 
                     class="w-full h-full object-cover"
                     (error)="handleImageError($event, trip.villeDepart)"
                     (load)="onImageLoad($event)"
                     loading="eager"
                     style="display: block; height: 100%; width: 100%; object-fit: cover;" />
                <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div class="absolute top-4 right-4 bg-white/90 px-3 py-1 rounded-full font-bold text-blue-600">
                  {{ trip.prix }} MAD
                </div>
                <div class="absolute bottom-4 left-4 text-white">
                  <h4 class="font-bold text-lg">{{ trip.villeDepart }}</h4>
                </div>
              </div>
              <div class="p-6">
                <h3 class="text-xl font-bold text-gray-800 mb-1">{{ trip.villeDepart }}</h3>
                <p class="text-gray-600 mb-4 flex items-center gap-2">
                  <i class="fas fa-arrow-right text-blue-600"></i>
                  {{ trip.villeArrive }}
                </p>
                <div class="flex items-center gap-4 text-sm text-gray-600 mb-4">
                  <span class="flex items-center gap-1"><i class="fas fa-calendar"></i> {{ formatDate(trip.dateDepart) }}</span>
                  <span class="flex items-center gap-1"><i class="fas fa-clock"></i> {{ trip.heureDepart }}</span>
                  <span class="flex items-center gap-1"><i class="fas fa-users"></i> {{ trip.nombrePlace }} place{{ trip.nombrePlace > 1 ? 's' : '' }}</span>
                </div>
                <div class="flex gap-2">
                  <button (click)="viewTripDetails(trip.id)" class="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-semibold">
                    Voir plus
                  </button>
                  @if (authService.isAuthenticated() && trip.nombrePlace > 0) {
                    <button (click)="reserveTrip(trip.id)" class="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition font-semibold">
                      Réserver
                    </button>
                  }
                </div>
              </div>
            </div>
          }
          @if (latestTrips.length === 0) {
            <div class="col-span-full text-center py-12">
              <i class="fas fa-search text-6xl text-gray-300 mb-4"></i>
              <p class="text-gray-600 text-xl">Aucun trajet disponible pour le moment</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Testimonials -->
    <section id="temoignages" class="py-12 md:py-20 bg-blue-50">
      <div class="max-w-7xl mx-auto px-4">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl md:text-5xl font-bold mb-4" style="font-family: 'Space Grotesk', sans-serif;">Ce que disent nos voyageurs</h2>
          <p class="text-xl text-gray-600">Plus de {{ stats.reservations || 0 }}+ voyages réussis</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          @for (testimonial of testimonials; track testimonial.id) {
            <div class="testimonial-card bg-white rounded-2xl p-8">
              <div class="flex items-center gap-1 mb-4">
                @for (star of [1,2,3,4,5]; track star) {
                  <i class="fas fa-star text-yellow-400"></i>
                }
              </div>
              <p class="text-gray-700 mb-6 italic">"{{ testimonial.text }}"</p>
              <div class="flex items-center gap-4">
                <img [src]="testimonial.avatar" [alt]="testimonial.name" class="w-12 h-12 rounded-full object-cover" />
                <div>
                  <p class="font-bold">{{ testimonial.name }}</p>
                  <p class="text-sm text-gray-600">{{ testimonial.location }}</p>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Enhanced Services -->
    <section class="py-20 bg-white">
      <div class="max-w-7xl mx-auto px-4">
        <h2 class="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-4" style="font-family: 'Space Grotesk', sans-serif;">Pourquoi choisir AJINI ?</h2>
        <p class="text-xl text-gray-600 text-center mb-12">Découvrez tous nos avantages</p>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div class="service-card text-center p-8 rounded-2xl border-2 border-gray-100 hover:border-blue-500 transition group">
            <div class="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition">
              <i class="fa-solid fa-wallet text-white text-3xl"></i>
            </div>
            <h3 class="text-2xl font-bold mb-4">Économisez jusqu'à 70%</h3>
            <p class="text-gray-600 mb-4">Partagez les frais de trajet et voyagez à moindre coût comparé aux transports traditionnels.</p>
            <div class="text-3xl font-bold text-green-600">-70%</div>
          </div>

          <div class="service-card text-center p-8 rounded-2xl border-2 border-gray-100 hover:border-green-500 transition group">
            <div class="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition">
              <i class="fa-solid fa-shield-check text-white text-3xl"></i>
            </div>
            <h3 class="text-2xl font-bold mb-4">Voyagez en toute confiance</h3>
            <p class="text-gray-600 mb-4">Profils vérifiés, avis authentiques et système de notation pour votre tranquillité d'esprit.</p>
            <div class="text-3xl font-bold text-blue-600">4.8/5</div>
          </div>

          <div class="service-card text-center p-8 rounded-2xl border-2 border-gray-100 hover:border-purple-500 transition group">
            <div class="w-20 h-20 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition">
              <i class="fa-solid fa-leaf text-white text-3xl"></i>
            </div>
            <h3 class="text-2xl font-bold mb-4">Éco-responsable</h3>
            <p class="text-gray-600 mb-4">Réduisez votre empreinte carbone en partageant votre véhicule avec d'autres voyageurs.</p>
            <div class="text-3xl font-bold text-green-600">-50% CO₂</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Trust & Safety -->
    <section class="py-20 bg-blue-900 text-white">
      <div class="max-w-7xl mx-auto px-4">
        <div class="text-center mb-12">
          <h2 class="text-3xl sm:text-4xl md:text-5xl font-bold mb-4" style="font-family: 'Space Grotesk', sans-serif;">Sécurité et confiance</h2>
          <p class="text-xl opacity-90">Votre sécurité est notre priorité</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div class="trust-card text-center p-6 bg-white/10 rounded-xl">
            <i class="fas fa-id-card text-4xl mb-4 text-yellow-400"></i>
            <h3 class="font-bold mb-2">Vérification d'identité</h3>
            <p class="text-sm opacity-80">Tous les conducteurs sont vérifiés</p>
          </div>
          <div class="trust-card text-center p-6 bg-white/10 rounded-xl">
            <i class="fas fa-star text-4xl mb-4 text-yellow-400"></i>
            <h3 class="font-bold mb-2">Système d'avis</h3>
            <p class="text-sm opacity-80">Notation après chaque voyage</p>
          </div>
          <div class="trust-card text-center p-6 bg-white/10 rounded-xl">
            <i class="fas fa-headset text-4xl mb-4 text-yellow-400"></i>
            <h3 class="font-bold mb-2">Support 24/7</h3>
            <p class="text-sm opacity-80">Assistance disponible à tout moment</p>
          </div>
          <div class="trust-card text-center p-6 bg-white/10 rounded-xl">
            <i class="fas fa-shield-alt text-4xl mb-4 text-yellow-400"></i>
            <h3 class="font-bold mb-2">Assurance incluse</h3>
            <p class="text-sm opacity-80">Protection pour tous les passagers</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Popular Cities Section with Horizontal Scroll -->
    <section class="cities-section py-16 bg-white overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 mb-12">
        <div class="text-center">
          <h2 class="text-3xl sm:text-4xl md:text-5xl font-bold mb-4" style="font-family: 'Space Grotesk', sans-serif;">Villes populaires au Maroc</h2>
          <p class="text-xl text-gray-600">Découvrez les destinations les plus recherchées</p>
        </div>
      </div>
      <div class="cities-container-wrapper relative">
        <div class="cities-container flex gap-6 md:gap-8 px-4 md:px-8" style="will-change: transform;">
          @for (city of majorCities; track city.name) {
            <div class="city-card flex-shrink-0 group cursor-pointer overflow-hidden rounded-xl shadow-lg w-72 md:w-80" style="will-change: transform;">
              <div class="relative h-64 md:h-80 overflow-hidden">
                <img [src]="city.image" [alt]="city.name" 
                     class="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                     (error)="handleImageError($event, city.name)"
                     loading="lazy" />
                <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                <div class="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <h3 class="text-2xl md:text-3xl font-bold mb-2" style="font-family: 'Space Grotesk', sans-serif;">{{ city.name }}</h3>
                  <p class="text-base md:text-lg opacity-90">{{ city.description }}</p>
                </div>
              </div>
            </div>
          }
          <!-- Duplicate for infinite scroll effect -->
          @for (city of majorCities; track city.name + '-dup') {
            <div class="city-card flex-shrink-0 group cursor-pointer overflow-hidden rounded-xl shadow-lg w-72 md:w-80" style="will-change: transform;">
              <div class="relative h-64 md:h-80 overflow-hidden">
                <img [src]="city.image" [alt]="city.name" 
                     class="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                     (error)="handleImageError($event, city.name)"
                     loading="lazy" />
                <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                <div class="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <h3 class="text-2xl md:text-3xl font-bold mb-2" style="font-family: 'Space Grotesk', sans-serif;">{{ city.name }}</h3>
                  <p class="text-base md:text-lg opacity-90">{{ city.description }}</p>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Statistics -->
    <section class="py-16 bg-gray-50">
      <div class="max-w-7xl mx-auto px-4">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div class="p-6 rounded-xl bg-blue-50">
            <div class="stat-number stat-users text-5xl font-bold mb-2 text-blue-600">{{ stats.users || 0 }}+</div>
            <div class="text-xl text-gray-700 font-semibold">Utilisateurs actifs</div>
          </div>
          <div class="p-6 rounded-xl bg-purple-50">
            <div class="stat-number stat-trips text-5xl font-bold mb-2 text-purple-600">{{ stats.trips || 0 }}+</div>
            <div class="text-xl text-gray-700 font-semibold">Trajets disponibles</div>
          </div>
          <div class="p-6 rounded-xl bg-green-50">
            <div class="stat-number stat-reservations text-5xl font-bold mb-2 text-green-600">{{ stats.reservations || 0 }}+</div>
            <div class="text-xl text-gray-700 font-semibold">Réservations</div>
          </div>
          <div class="p-6 rounded-xl bg-orange-50">
            <div class="stat-number stat-cities text-5xl font-bold mb-2 text-orange-600">{{ stats.cities || 0 }}+</div>
            <div class="text-xl text-gray-700 font-semibold">Villes desservies</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Become a Driver -->
    <section id="devenir-conducteur" class="py-20 bg-orange-500 text-white">
      <div class="max-w-7xl mx-auto px-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div class="driver-content">
            <h2 class="text-5xl font-bold mb-6" style="font-family: 'Space Grotesk', sans-serif;">Gagnez de l'argent en conduisant</h2>
            <p class="text-xl mb-6 opacity-90">Transformez vos trajets en revenus supplémentaires. Partagez votre véhicule et gagnez jusqu'à 2000 MAD par mois.</p>
            <ul class="space-y-4 mb-8">
              <li class="flex items-center gap-3">
                <i class="fas fa-check-circle text-2xl"></i>
                <span>Gains flexibles selon vos disponibilités</span>
              </li>
              <li class="flex items-center gap-3">
                <i class="fas fa-check-circle text-2xl"></i>
                <span>Rencontrez de nouvelles personnes</span>
              </li>
              <li class="flex items-center gap-3">
                <i class="fas fa-check-circle text-2xl"></i>
                <span>Paiement sécurisé et rapide</span>
              </li>
            </ul>
            @if (!authService.isAuthenticated()) {
              <button (click)="router.navigate(['/auth/register'])" class="bg-white text-orange-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition">
                Devenir conducteur gratuitement
              </button>
            } @else {
              <button (click)="router.navigate(['/dashboard'])" class="bg-white text-orange-600 px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-100 transition">
                Publier mon premier trajet
              </button>
            }
          </div>
          <div class="hidden md:block">
            <img src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&q=80" alt="Driver" class="driver-image rounded-2xl" />
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section id="faq" class="py-16 bg-gray-100">
      <div class="max-w-4xl mx-auto px-4">
        <h2 class="text-4xl font-bold text-center mb-12" style="font-family: 'Space Grotesk', sans-serif;">Questions fréquentes</h2>
        <div class="space-y-4">
          @for (faq of faqs; track faq.id) {
            <div class="faq-item bg-white rounded-lg overflow-hidden">
              <button (click)="toggleFaq(faq.id)" class="w-full p-4 flex justify-between items-center hover:bg-gray-50 transition">
                <span class="font-semibold text-lg">{{ faq.question }}</span>
                <i class="fas transition-transform" [class.fa-chevron-down]="!faq.open" [class.fa-chevron-up]="faq.open"></i>
              </button>
              @if (faq.open) {
                <div class="p-4 border-t border-gray-200">
                  <p class="text-gray-700">{{ faq.answer }}</p>
                </div>
              }
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Contact Form -->
    <section id="contact" class="py-16 bg-white">
      <div class="max-w-7xl mx-auto px-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div class="contact-info">
            <h2 class="text-4xl font-bold mb-6" style="font-family: 'Space Grotesk', sans-serif;">Contactez-nous</h2>
            <p class="mb-4 text-lg text-gray-700">Vous avez des questions ? Notre équipe est là pour vous aider !</p>
            <div class="space-y-4 mb-6">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <i class="fas fa-envelope text-blue-600"></i>
                </div>
                <a href="mailto:TeamPfe@gmail.com" class="text-blue-600 hover:underline font-semibold">
                  TeamPfe&#64;gmail.com
                </a>
              </div>
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <i class="fas fa-phone text-green-600"></i>
                </div>
                <span class="font-semibold">+221 681988613</span>
              </div>
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <i class="fas fa-clock text-purple-600"></i>
                </div>
                <span class="font-semibold">Disponible 24/7</span>
              </div>
            </div>
            <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&q=80" alt="Contact" class="w-full h-64 object-cover rounded-lg" />
          </div>

          <div class="contact-form bg-blue-50 rounded-2xl p-8">
            <form [formGroup]="contactForm" (ngSubmit)="onContactSubmit()" class="space-y-4">
              <div>
                <label class="block text-gray-700 font-bold mb-2">Nom complet</label>
                <input type="text" formControlName="nomComplet"
                  class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                @if (contactForm.get('nomComplet')?.invalid && contactForm.get('nomComplet')?.touched) {
                  <p class="text-red-600 text-sm mt-1">Le nom est requis</p>
                }
              </div>
              <div>
                <label class="block text-gray-700 font-bold mb-2">Email</label>
                <input type="email" formControlName="emailContact"
                  class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                @if (contactForm.get('emailContact')?.invalid && contactForm.get('emailContact')?.touched) {
                  <p class="text-red-600 text-sm mt-1">Email invalide</p>
                }
              </div>
              <div>
                <label class="block text-gray-700 font-bold mb-2">Sujet</label>
                <input type="text" formControlName="sujet"
                  class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                @if (contactForm.get('sujet')?.invalid && contactForm.get('sujet')?.touched) {
                  <p class="text-red-600 text-sm mt-1">Le sujet est requis</p>
                }
              </div>
              <div>
                <label class="block text-gray-700 font-bold mb-2">Message</label>
                <textarea rows="5" formControlName="messageContact"
                  class="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"></textarea>
                @if (contactForm.get('messageContact')?.invalid && contactForm.get('messageContact')?.touched) {
                  <p class="text-red-600 text-sm mt-1">Le message est requis</p>
                }
              </div>
              <button type="submit" [disabled]="contactForm.invalid || isSubmittingContact"
                class="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50">
                {{ isSubmittingContact ? 'Envoi en cours...' : 'Envoyer le message' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="bg-gray-900 text-white py-12">
      <div class="max-w-7xl mx-auto px-4">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 class="text-2xl font-bold mb-4 text-gray-800" style="font-family: 'Space Grotesk', sans-serif;">AJINI</h3>
            <p class="text-gray-400 mb-4">Rejoignez notre communauté pour des voyages économiques, écologiques et sécurisés.</p>
            <div class="flex gap-4">
              <a href="#" class="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition">
                <i class="fab fa-facebook-f"></i>
              </a>
              <a href="#" class="w-10 h-10 bg-pink-600 rounded-full flex items-center justify-center hover:bg-pink-700 transition">
                <i class="fab fa-instagram"></i>
              </a>
              <a href="#" class="w-10 h-10 bg-blue-400 rounded-full flex items-center justify-center hover:bg-blue-500 transition">
                <i class="fab fa-twitter"></i>
              </a>
            </div>
          </div>
          <div>
            <h5 class="font-bold mb-4"><i class="fas fa-link mr-2"></i> Liens rapides</h5>
            <ul class="space-y-2 text-gray-400">
              <li><a href="#recherche" class="hover:text-white transition">Accueil</a></li>
              <li><a href="#comment-ca-marche" class="hover:text-white transition">Comment ça marche</a></li>
              <li><a href="#temoignages" class="hover:text-white transition">Témoignages</a></li>
              <li><a href="#contact" class="hover:text-white transition">Contact</a></li>
            </ul>
          </div>
          <div>
            <h5 class="font-bold mb-4"><i class="fas fa-user-circle mr-2"></i> Compte</h5>
            <ul class="space-y-2 text-gray-400">
              <li><a routerLink="/auth/register" class="hover:text-white transition">Créer un compte</a></li>
              <li><a routerLink="/auth/login" class="hover:text-white transition">Se connecter</a></li>
              @if (authService.isAuthenticated()) {
                <li><a routerLink="/dashboard" class="hover:text-white transition">Tableau de bord</a></li>
              }
            </ul>
          </div>
          <div>
            <h5 class="font-bold mb-4"><i class="fas fa-headset mr-2"></i> Support</h5>
            <p class="text-gray-400 mb-4">Besoin d'aide ? Contactez-nous !</p>
            <div class="space-y-2 text-gray-400">
              <p><i class="fas fa-envelope mr-2"></i> TeamPfe&#64;gmail.com</p>
              <p><i class="fas fa-phone mr-2"></i> +221 681988613</p>
            </div>
          </div>
        </div>
        <div class="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2024 AJINI. Tous droits réservés.</p>
          <div class="mt-4 flex items-center justify-center gap-2">
            <p class="text-sm">Développé avec <i class="fas fa-heart text-red-500 mx-1"></i> par</p>
            <a 
              href="https://github.com/Volver555" 
              target="_blank" 
              rel="noopener noreferrer"
              class="text-white hover:text-gray-300 transition flex items-center gap-2 font-semibold"
            >
              <i class="fab fa-github text-lg"></i>
              <span>Volver555</span>
            </a>
          </div>
        </div>
      </div>
    </footer>

    <!-- Back to Top Button -->
    <button *ngIf="showBackToTop" (click)="scrollToTop()" 
      class="back-to-top fixed bottom-4 right-4 md:bottom-8 md:right-8 bg-blue-600 text-white w-10 h-10 md:w-12 md:h-12 rounded-full hover:bg-blue-700 transition z-50 flex items-center justify-center">
      <i class="fas fa-arrow-up text-sm md:text-base"></i>
    </button>
  `,
  styles: [`
    .hero-section {
      position: relative;
    }
    #threeContainer {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      z-index: 0;
    }
    #threeContainer canvas {
      display: block;
      width: 100% !important;
      height: 100% !important;
      object-fit: cover;
    }
    /* Remove header container - only show nav as pill */
    header {
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
      padding: 0 !important;
      margin: 0 !important;
    }
    header nav {
      border-radius: 9999px !important;
    }
    @media (max-width: 768px) {
      .hero-section {
        min-height: 100vh;
      }
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .fade-in {
      animation: fadeIn 0.6s ease-out;
    }
    /* Cities horizontal scroll styles */
    .cities-section {
      position: relative;
    }
    .cities-container-wrapper {
      overflow: hidden;
    }
    .cities-container {
      display: flex;
      will-change: transform;
    }
    .city-card {
      transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .city-card:hover {
      transform: translateY(-8px) scale(1.02);
    }
    /* Smooth scroll behavior */
    html {
      scroll-behavior: smooth;
    }
  `],
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('heroSection') heroSection!: ElementRef;
  @ViewChild('howItWorks') howItWorks!: ElementRef;
  @ViewChild('latestTrips') latestTripsSection!: ElementRef;
  @ViewChild('testimonials') testimonialsSection!: ElementRef;
  @ViewChild('services') servicesSection!: ElementRef;
  @ViewChild('trustSafety') trustSafetySection!: ElementRef;
  @ViewChild('stats') statsSection!: ElementRef;
  @ViewChild('driverSection') driverSection!: ElementRef;
  @ViewChild('contactSection') contactSection!: ElementRef;
  @ViewChild('threeContainer', { static: false }) threeContainer!: ElementRef;

  // Three.js properties - exact match from original
  private scene!: THREE.Scene;
  private virtualScene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private model: any = null;
  private modelZ = 0;
  private shadowGroup = new THREE.Group();
  private animationId: number | null = null;
  private mixer: THREE.AnimationMixer | null = null;
  private clock = new THREE.Clock();
  private cameraAnimationId: number | null = null;
  private cameraMoveLock = false;
  private cameraX: number = 0;
  private cameraZ: number = 0;
  private offset = Math.random() * 10;
  private controls: OrbitControls | null = null;
  private virtualBackgroundMesh: THREE.Mesh | null = null;
  private initialSpotLight: THREE.SpotLight | null = null;
  private cubeCamera: THREE.CubeCamera | null = null;

  searchForm: FormGroup;
  contactForm: FormGroup;
  cities: any[] = [];
  filteredDepartCities: any[] = [];
  filteredArriveCities: any[] = [];
  latestTrips: any[] = [];
  stats: any = {};
  animatedText = 'Voyage!';
  minDate: string;
  isSubmittingContact = false;
  showBackToTop = false;
  mobileMenuOpen = false;
  
  // 3D Model Color Controls
  carCoatColor = '#FFFFFF'; // Car body color - White
  backLightColor = '#D4A574'; // Background/environment light color - Caramel grey
  
  // Major Moroccan cities with images - using verified working Unsplash URLs
  majorCities = [
    { name: 'Casablanca', image: 'https://images.unsplash.com/photo-1538230575309-59dfc388ae36?w=800&h=600&fit=crop&auto=format', description: 'La capitale économique du Maroc' },
    { name: 'Rabat', image: 'https://images.unsplash.com/photo-1704738795093-5d8f864f4330?w=800&h=600&fit=crop&auto=format', description: 'La capitale administrative' },
    { name: 'Marrakech', image: 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800&h=600&fit=crop&auto=format', description: 'La ville rouge, joyau du sud' },
    { name: 'Fès', image: 'https://images.unsplash.com/photo-1559925523-10de9e23cf90?w=800&h=600&fit=crop&auto=format', description: 'La capitale spirituelle et culturelle' },
    { name: 'Tanger', image: 'https://images.unsplash.com/photo-1582919534700-acf2374f10d3?w=800&h=600&fit=crop&auto=format', description: 'La porte de l\'Afrique' },
    { name: 'Agadir', image: 'https://images.unsplash.com/photo-1710092538995-4af0c11a3f3c?w=800&h=600&fit=crop&auto=format', description: 'La perle du sud et station balnéaire' },
    { name: 'Meknès', image: 'https://images.unsplash.com/photo-1560441269-176049e9989e?w=800&h=600&fit=crop&auto=format', description: 'La ville impériale' },
    { name: 'Oujda', image: 'https://images.unsplash.com/photo-1594155434520-6a4d74dd0458?w=800&h=600&fit=crop&auto=format', description: 'La porte de l\'Orient' }
  ];
  
  // City image mapping - using verified working Unsplash URLs for each city
  getCityImage(cityName: string): string {
    if (!cityName) {
      return 'https://picsum.photos/seed/morocco/800/600';
    }
    
    // Normalize city name: remove accents, convert to lowercase, trim whitespace
    const normalizedName = cityName
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
      .replace(/[^\w\s-]/g, '') // Remove special characters except spaces and hyphens
      .replace(/\s+/g, ''); // Remove all spaces for seed
    
    // Map city names to verified working Unsplash URLs (with multiple variations)
    // Using direct Unsplash image URLs that don't require authentication
    const cityImageMap: { [key: string]: string } = {
      // Casablanca variations - using direct image URL
      'casablanca': 'https://images.unsplash.com/photo-1538230575309-59dfc388ae36?w=800&h=600&fit=crop',
      'casa': 'https://images.unsplash.com/photo-1538230575309-59dfc388ae36?w=800&h=600&fit=crop',
      // Rabat variations
      'rabat': 'https://images.unsplash.com/photo-1704738795093-5d8f864f4330?w=800&h=600&fit=crop',
      // Marrakech variations
      'marrakech': 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800&h=600&fit=crop',
      'marrakesh': 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=800&h=600&fit=crop',
      // Fez variations
      'fes': 'https://images.unsplash.com/photo-1559925523-10de9e23cf90?w=800&h=600&fit=crop',
      'fès': 'https://images.unsplash.com/photo-1559925523-10de9e23cf90?w=800&h=600&fit=crop',
      'fez': 'https://images.unsplash.com/photo-1559925523-10de9e23cf90?w=800&h=600&fit=crop',
      // Tangier variations
      'tanger': 'https://images.unsplash.com/photo-1582919534700-acf2374f10d3?w=800&h=600&fit=crop',
      'tangier': 'https://images.unsplash.com/photo-1582919534700-acf2374f10d3?w=800&h=600&fit=crop',
      'tanga': 'https://images.unsplash.com/photo-1582919534700-acf2374f10d3?w=800&h=600&fit=crop',
      // Agadir variations
      'agadir': 'https://images.unsplash.com/photo-1710092538995-4af0c11a3f3c?w=800&h=600&fit=crop',
      // Meknes variations
      'meknes': 'https://images.unsplash.com/photo-1560441269-176049e9989e?w=800&h=600&fit=crop',
      'meknès': 'https://images.unsplash.com/photo-1560441269-176049e9989e?w=800&h=600&fit=crop',
      // Oujda variations
      'oujda': 'https://images.unsplash.com/photo-1594155434520-6a4d74dd0458?w=800&h=600&fit=crop',
      // Tetouan variations
      'tetouan': 'https://images.unsplash.com/photo-1582919534700-acf2374f10d3?w=800&h=600&fit=crop',
      'tétouan': 'https://images.unsplash.com/photo-1582919534700-acf2374f10d3?w=800&h=600&fit=crop',
      // Sale variations
      'sale': 'https://images.unsplash.com/photo-1704738795093-5d8f864f4330?w=800&h=600&fit=crop',
      'salé': 'https://images.unsplash.com/photo-1704738795093-5d8f864f4330?w=800&h=600&fit=crop',
      // Kenitra variations
      'kenitra': 'https://images.unsplash.com/photo-1704738795093-5d8f864f4330?w=800&h=600&fit=crop',
      'kenitira': 'https://images.unsplash.com/photo-1704738795093-5d8f864f4330?w=800&h=600&fit=crop',
      // Safi variations
      'safi': 'https://images.unsplash.com/photo-1710092538995-4af0c11a3f3c?w=800&h=600&fit=crop',
      // Essaouira variations
      'essaouira': 'https://images.unsplash.com/photo-1710092538995-4af0c11a3f3c?w=800&h=600&fit=crop',
      'essaouirah': 'https://images.unsplash.com/photo-1710092538995-4af0c11a3f3c?w=800&h=600&fit=crop',
      // Other common cities
      'ifrane': 'https://images.unsplash.com/photo-1559925523-10de9e23cf90?w=800&h=600&fit=crop',
      'chefchaouen': 'https://images.unsplash.com/photo-1559925523-10de9e23cf90?w=800&h=600&fit=crop',
      'larache': 'https://images.unsplash.com/photo-1582919534700-acf2374f10d3?w=800&h=600&fit=crop',
      'eljadida': 'https://images.unsplash.com/photo-1538230575309-59dfc388ae36?w=800&h=600&fit=crop',
      'nador': 'https://images.unsplash.com/photo-1594155434520-6a4d74dd0458?w=800&h=600&fit=crop',
      'berrechid': 'https://images.unsplash.com/photo-1704738795093-5d8f864f4330?w=800&h=600&fit=crop'
    };
    
    // First normalize for matching (with spaces preserved)
    const normalizedForMatch = cityName
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
      .replace(/[^\w\s-]/g, '') // Remove special characters except spaces and hyphens
      .replace(/\s+/g, ' '); // Replace multiple spaces with single space
    
    // Try exact match first
    if (cityImageMap[normalizedForMatch]) {
      return cityImageMap[normalizedForMatch];
    }
    
    // Try partial match (for cases like "Casablanca, Morocco" or "Casablanca (Casa)")
    for (const [key, url] of Object.entries(cityImageMap)) {
      if (normalizedForMatch.includes(key) || key.includes(normalizedForMatch)) {
        return url;
      }
    }
    
    // Use Picsum Photos as a reliable fallback (seed-based, always works)
    // Use normalized name without spaces as seed
    const seed = normalizedName || 'morocco';
    const picsumUrl = `https://picsum.photos/seed/${seed}/800/600`;
    return picsumUrl;
  }

  // Handle image loading errors with multiple fallbacks
  handleImageError(event: any, cityName: string) {
    const img = event.target as HTMLImageElement;
    const currentSrc = img.src;
    
    console.error(`Image failed to load for "${cityName}": ${currentSrc}`);
    
    // If it's already a placeholder, don't retry
    if (currentSrc.includes('placeholder') || currentSrc.includes('placehold') || currentSrc.includes('dummyimage')) {
      console.log('Already using placeholder, skipping retry');
      return;
    }
    
    // Try to get a different image for this city first
    const normalizedName = cityName?.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '') || '';
    
    // Try using Picsum Photos as a more reliable fallback
    const picsumUrl = `https://picsum.photos/seed/${encodeURIComponent(normalizedName)}/800/600`;
    
    if (!currentSrc.includes('picsum.photos')) {
      console.log(`Trying Picsum Photos for "${cityName}": ${picsumUrl}`);
      img.src = picsumUrl;
      img.onerror = () => {
        // Final fallback to placeholder
        const placeholderUrl = `https://via.placeholder.com/800x600/4A5568/FFFFFF?text=${encodeURIComponent(cityName || 'Morocco')}`;
        console.log(`Using placeholder for "${cityName}": ${placeholderUrl}`);
        img.src = placeholderUrl;
      };
    } else {
      // Already tried Picsum, use placeholder
      const placeholderUrl = `https://via.placeholder.com/800x600/4A5568/FFFFFF?text=${encodeURIComponent(cityName || 'Morocco')}`;
      console.log(`Final fallback to placeholder for "${cityName}": ${placeholderUrl}`);
      img.src = placeholderUrl;
    }
  }
  
  // Track successful image loads for debugging
  onImageLoad(event: any) {
    const img = event.target as HTMLImageElement;
    console.log(`Image loaded successfully: ${img.src}`);
  }
  testimonials = [
    {
      id: 1,
      name: 'Ahmed Benali',
      location: 'Casablanca',
      text: 'Excellent service ! J\'ai économisé énormément d\'argent sur mes trajets. Les conducteurs sont toujours ponctuels et sympathiques.',
      avatar: 'https://i.pravatar.cc/150?img=12'
    },
    {
      id: 2,
      name: 'Fatima Alami',
      location: 'Rabat',
      text: 'Très pratique et économique. Je voyage régulièrement entre Rabat et Casablanca, et c\'est devenu mon moyen de transport préféré.',
      avatar: 'https://i.pravatar.cc/150?img=47'
    },
    {
      id: 3,
      name: 'Youssef Amrani',
      location: 'Marrakech',
      text: 'Plateforme fiable avec des profils vérifiés. Je me sens en sécurité et j\'ai fait de belles rencontres. Je recommande !',
      avatar: 'https://i.pravatar.cc/150?img=33'
    }
  ];
  faqs = [
    {
      id: 1,
      question: 'Qu\'est-ce que le covoiturage ?',
      answer: 'Le covoiturage consiste à partager son véhicule pour des trajets occasionnels ou réguliers. C\'est une manière conviviale, économique et écologique de voyager tout en réduisant vos coûts et votre empreinte carbone.',
      open: false,
    },
    {
      id: 2,
      question: 'Comment voir les annonces en ligne ?',
      answer: 'Vous pouvez accéder à la liste de tous les trajets disponibles en utilisant le formulaire de recherche en haut de la page. Entrez votre ville de départ, destination, date et nombre de passagers.',
      open: false,
    },
    {
      id: 3,
      question: 'Comment réserver un trajet ?',
      answer: 'Cherchez l\'offre qui vous convient, cliquez sur "Réserver", puis rendez-vous au point de départ avec une pièce d\'identité. Le paiement se fait directement au conducteur.',
      open: false,
    },
    {
      id: 4,
      question: 'Comment devenir conducteur ?',
      answer: 'Créez un compte gratuit, ajoutez votre véhicule et votre permis de conduire, puis publiez vos trajets. Vous pouvez commencer à gagner de l\'argent dès aujourd\'hui !',
      open: false,
    },
  ];

  constructor(
    public router: Router,
    private fb: FormBuilder,
    private tripsService: TripsService,
    private apiService: ApiService,
    private contactService: ContactService,
    public authService: AuthService,
  ) {
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];

    this.searchForm = this.fb.group({
      villeDepart: ['', Validators.required],
      villeArrive: [''],
      date: [this.minDate, Validators.required],
      passengers: [''],
    });

    this.contactForm = this.fb.group({
      nomComplet: ['', Validators.required],
      emailContact: ['', [Validators.required, Validators.email]],
      sujet: ['', Validators.required],
      messageContact: ['', Validators.required],
    });
  }

  ngOnInit() {
    this.loadCities();
    this.loadLatestTrips();
    this.loadStats();
    this.startTextAnimation();
  }

  ngAfterViewInit() {
    // Wait for DOM and data to be ready
    setTimeout(() => {
      if (this.threeContainer?.nativeElement) {
        console.log('Initializing Three.js...');
        this.initThreeJS();
      } else {
        console.error('Three.js container not found!');
      }
      this.initAnimations();
    }, 100);
  }

  ngOnDestroy() {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
    if (this.cameraAnimationId !== null) {
      cancelAnimationFrame(this.cameraAnimationId);
    }
    if (this.controls) {
      this.controls.dispose();
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
    if (this.mixer && this.model?.scene) {
      this.mixer.uncacheRoot(this.model.scene);
    }
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
    }
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu() {
    this.mobileMenuOpen = false;
  }

  initThreeJS() {
    if (!this.threeContainer || !this.threeContainer.nativeElement) {
      console.error('Three.js container not available');
      return;
    }

    // Store container reference - canvas will be appended AFTER model loads
    this.containerElement = this.threeContainer.nativeElement;
    
    if (!this.containerElement) {
      console.error('Container element not available');
      return;
    }
    
    // Wait for container to have dimensions
    if (this.containerElement.clientWidth === 0 || this.containerElement.clientHeight === 0) {
      setTimeout(() => this.initThreeJS(), 100);
      return;
    }

    // Initialize everything - exact sequence from original
    this.initScene();
  }

  private containerElement?: HTMLElement;


  async initScene() {
    // Create scene FIRST (exact from original)
    this.scene = new THREE.Scene();
    console.log('Scene created');
    
    // Virtual scene for environment
    this.virtualScene = new THREE.Scene();

    // Get container dimensions
    const width = this.containerElement?.clientWidth || window.innerWidth;
    const height = this.containerElement?.clientHeight || window.innerHeight;
    const RADIO = width / height;
    const DPR = window.devicePixelRatio;
    
    console.log('Container dimensions:', width, 'x', height, 'RADIO:', RADIO);

    // Set renderer (exact from original - call setRender equivalent)
    this.setRender(width, height, DPR);
    
    // Set camera (exact from original)
    this.setCamera(RADIO);
    
    // Set ambient light (exact from original)
    this.setAmbientLight();
    
    // Load 3D model
    await this.load3DModel();
    
    // Customize model
    this.customModel();
    
    // Set spot light
    this.setSpotLight();

    const t = 600;
    setTimeout(() => {
      // Set HDR environment
      this.setEnvironment(this.scene, 256, Infinity);
      // Set moving spot
      this.setMovingSpot(this.virtualScene);
    }, t * 2);

    setTimeout(() => {
      // Hide initial spot light
      if (this.initialSpotLight) {
        this.initialSpotLight.visible = false;
      }
      // Set big spot light
      this.setBigSpotLight();
      // Set contact shadow
      this.setContactShadow();
    }, 3 * t);

    setTimeout(() => {
      // Set camera animation
      this.setCameraAnimate();
    }, t * 5);

    // Add controls
    this.addControls();

    // Append canvas to DOM AFTER everything is loaded (exact from original)
    if (this.containerElement && this.renderer) {
      // Clear any existing canvas
      while (this.containerElement.firstChild) {
        this.containerElement.removeChild(this.containerElement.firstChild);
      }
      this.containerElement.appendChild(this.renderer.domElement);
      
      // Ensure canvas is visible and properly positioned
      this.renderer.domElement.style.position = 'absolute';
      this.renderer.domElement.style.top = '0';
      this.renderer.domElement.style.left = '0';
      this.renderer.domElement.style.width = '100%';
      this.renderer.domElement.style.height = '100%';
      this.renderer.domElement.style.display = 'block';
      
      console.log('Canvas appended to DOM with dimensions:', this.renderer.domElement.width, 'x', this.renderer.domElement.height);
      
      // Force an immediate render
      this.renderer.render(this.scene, this.camera);
    }

    // Start auto render
    this.autoRender();

    // Listen to page size changes
    this.listenPageSizeChange();
  }

  setRender(width: number, height: number, DPR: number) {
    // Exact from original setRender function
    this.renderer = new THREE.WebGLRenderer({
      powerPreference: 'high-performance',
      antialias: true,
      alpha: true
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(DPR);
    this.renderer.setClearColor(0x000000, 1); // Darkest black background
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    console.log('Renderer configured with size:', width, 'x', height);
  }

  setCamera(RADIO: number) {
    // Exact from original setCamera function
    this.camera = new THREE.PerspectiveCamera(30, RADIO);
    this.camera.position.set(0, 0.8, 8);
    this.camera.castShadow = true;
    this.scene.add(this.camera);
    
    // Make camera look at origin where model will be
    this.camera.lookAt(0, 0, 0);
    console.log('Camera set at position:', this.camera.position);
    console.log('Camera looking at origin (0, 0, 0)');
  }

  private resizeHandler?: () => void;

  // Helper functions - exact from original
  getMaterials(scene: THREE.Scene) {
    const data: any = { nodes: {}, materials: {} };
    if (!scene) return data;

    scene.traverse((obj: any) => {
      if (obj.name) {
        data.nodes[obj.name] = obj;
      }
      if (obj.material && !data.materials[obj.material.name]) {
        data.materials[obj.material.name] = obj.material;
      }
    });
    return data;
  }

  changModel(model: any, nodeName: string, options: any) {
    if (model?.materials?.[nodeName]) {
      const material = model.materials[nodeName];
      // Handle color conversion if provided
      if (options.color) {
        if (options.color instanceof THREE.Color) {
          if (material.color) {
            material.color.copy(options.color);
          }
        } else {
          material.color = new THREE.Color(options.color);
        }
        delete options.color; // Remove from options so we don't overwrite with Object.assign
      }
      Object.assign(material, options);
      material.needsUpdate = true;
    }
  }

  generateVirtualLight(options: any) {
    const {
      form = 'rect',
      intensity = 1,
      color = 'white',
      scale = [1, 1, 1],
      toneMapped = false,
      position = [0, 0, 0],
      rotation = [0, 0, 0],
      target
    } = options;

    let geometry: THREE.BufferGeometry;
    if (form === 'circle') {
      geometry = new THREE.RingGeometry(0, 1, 64);
    } else if (form === 'ring') {
      geometry = new THREE.RingGeometry(0.5, 1, 64);
    } else {
      geometry = new THREE.PlaneGeometry();
    }

    const material = new THREE.MeshBasicMaterial({
      toneMapped: toneMapped,
      side: THREE.DoubleSide,
      color: color as any
    });
    material.color.multiplyScalar(intensity);

    const mesh = new THREE.Mesh(geometry, material);
    if (Array.isArray(scale)) {
      const scaleArray = scale as [number, number, number];
      mesh.scale.set(scaleArray[0], scaleArray[1], scaleArray[2]);
    } else {
      mesh.scale.set(scale, scale, scale);
    }
    
    const posArray = position as [number, number, number];
    mesh.position.set(posArray[0], posArray[1], posArray[2]);
    
    const rotArray = rotation as [number, number, number];
    mesh.rotation.set(rotArray[0], rotArray[1], rotArray[2]);
    
    if (target) {
      const targetArray = target as [number, number, number];
      mesh.lookAt(new THREE.Vector3(targetArray[0], targetArray[1], targetArray[2]));
    }
    return mesh;
  }

  setAmbientLight() {
    const ambientLight = new THREE.AmbientLight(0x404040, 0.2);
    this.scene.add(ambientLight);
  }

  setSpotLight() {
    this.initialSpotLight = new THREE.SpotLight(0xffffff, 2);
    this.initialSpotLight.position.set(0, 15, 0);
    this.initialSpotLight.penumbra = 1;
    this.initialSpotLight.angle = 0.3;
    this.initialSpotLight.shadow.bias = -0.0001;
    this.initialSpotLight.castShadow = true;
    this.initialSpotLight.target.position.set(0, 0, 6);
    this.scene.add(this.initialSpotLight.target);
    this.scene.add(this.initialSpotLight);
  }

  async load3DModel() {
    try {
      console.log('=== STARTING 3D MODEL LOAD ===');
      console.log('Scene exists:', !!this.scene);
      console.log('Renderer exists:', !!this.renderer);
      console.log('Camera exists:', !!this.camera);
      
      // Model REQUIRES DRACO - use CDN decoder directly (matches Three.js 0.181.0)
      const gltfLoader = new GLTFLoader();
      const dracoLoader = new DRACOLoader();
      
      // Use Google CDN decoder - this version matches Three.js 0.181.0 and should be compatible
      // The versioned decoder path ensures compatibility with the Three.js version we're using
      const decoderPath = 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/';
      console.log('Using CDN DRACO decoder:', decoderPath);
      
      dracoLoader.setDecoderPath(decoderPath);
      
      // Preload decoder to ensure it's ready before loading model
      try {
        await dracoLoader.preload();
        console.log('DRACO decoder preloaded successfully from CDN');
      } catch (preloadError) {
        console.error('DRACO decoder preload failed:', preloadError);
        // Continue anyway - GLTFLoader will handle it
        console.warn('Continuing without preload - GLTFLoader will handle decoder loading');
      }
      
      gltfLoader.setDRACOLoader(dracoLoader);
      console.log('GLTFLoader configured with DRACO');

      // Load model - use environment variable for URL
      const modelUrl = `${this.apiService.animationsUrl}/911.glb`;
      console.log('Loading model from:', modelUrl);
      
      // Try loading with DRACO first
      let gltf;
      try {
        gltf = await gltfLoader.loadAsync(
          modelUrl,
          (progress) => {
            console.log('Loading progress:', progress);
          }
        );
        console.log('Model loaded successfully with DRACO');
      } catch (dracoError: any) {
        console.error('=== DRACO loading failed ===');
        console.error('Error type:', dracoError?.type);
        console.error('Error message:', dracoError?.error || dracoError?.message);
        console.log('Attempting to load without DRACO decoder (model might not need it)...');
        
        // Try loading without DRACO - sometimes models work without it
        const fallbackLoader = new GLTFLoader();
        try {
          gltf = await fallbackLoader.loadAsync(
            modelUrl,
            (progress) => {
              console.log('Fallback loading progress:', progress);
            }
          );
          console.log('Model loaded successfully without DRACO!');
        } catch (fallbackError) {
          console.error('=== ERROR LOADING 3D MODEL (both methods failed) ===');
          console.error('DRACO error:', dracoError);
          console.error('Fallback error:', fallbackError);
          throw fallbackError;
        }
      }
      
      console.log('=== MODEL LOADED SUCCESSFULLY ===');
      console.log('GLTF object:', gltf);
      console.log('Model scene:', gltf.scene);
      console.log('Model animations:', gltf.animations);
      console.log('Model cameras:', gltf.cameras);
      this.model = gltf;

      // Get materials and nodes - exact from original
      if (this.model.scene) {
        console.log('Processing model scene...');
        const { materials, nodes } = this.getMaterials(this.model.scene);
        console.log('Found materials:', Object.keys(materials));
        console.log('Found nodes:', Object.keys(nodes));
        
        Object.values(nodes).forEach((node: any) => {
          node.receiveShadow = false;
          node.castShadow = false;
        });
        Object.assign(this.model, { materials, nodes });
      }

      // Exact transform from original
      this.model.scene.scale.set(1.6, 1.6, 1.6);
      this.model.scene.position.set(0, 0, this.modelZ);
      this.model.scene.rotation.set(0, Math.PI, 0);
      
      console.log('Model scale: 1.6');
      console.log('Model position:', this.model.scene.position);
      console.log('Model rotation:', this.model.scene.rotation);
      
      // Make sure model is visible
      this.model.scene.visible = true;
      let meshCount = 0;
      this.model.scene.traverse((child: any) => {
        if (child.isMesh) {
          child.visible = true;
          meshCount++;
          console.log(`Mesh found: ${child.name || 'unnamed'}, visible: ${child.visible}`);
        }
      });
      console.log(`Total meshes in model: ${meshCount}`);
      
      // Calculate model bounding box
      const box = new THREE.Box3().setFromObject(this.model.scene);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      console.log('Model bounding box size:', size);
      console.log('Model bounding box center:', center);
      
      this.scene.add(this.model.scene);
      console.log('=== MODEL ADDED TO SCENE ===');
      console.log('Model scene visible:', this.model.scene.visible);
      console.log('Scene children count:', this.scene.children.length);
      
      // Force immediate render to see model
      if (this.renderer && this.camera) {
        this.renderer.render(this.scene, this.camera);
        console.log('Initial render after model load completed');
        console.log('Camera position:', this.camera.position);
        const direction = new THREE.Vector3();
        this.camera.getWorldDirection(direction);
        console.log('Camera direction:', direction);
      }
    } catch (error) {
      console.error('=== ERROR LOADING 3D MODEL ===');
      console.error('Error details:', error);
      console.error('Error message:', (error as any)?.message);
      console.error('Error stack:', (error as any)?.stack);
      
      // Log error but don't add test shapes
      console.error('Model loading failed - check network tab and console for details');
    }
  }

  customModel() {
    // Car color - use class property
    const carCoatColorObj = new THREE.Color(this.carCoatColor);
    
    // Update materials via changModel
    this.changModel(this.model, 'rubber', {
      color: '#222',
      roughness: 0.6,
      roughnessMap: null,
      normalScale: [4, 4]
    });
    
    this.changModel(this.model, 'window', {
      color: 'black',
      roughness: 0,
      clearcoat: 0.1
    });
    
    this.changModel(this.model, 'coat', {
      color: carCoatColorObj,
      envMapIntensity: 4
    });
    
    this.changModel(this.model, 'paint', {
      color: carCoatColorObj,
      roughness: 0.5,
      metalness: 0.8,
      envMapIntensity: 2
    });
    
    // Also traverse and update mesh materials directly to ensure color is applied
    if (this.model?.scene) {
      this.model.scene.traverse((child: any) => {
        if (child.isMesh && child.material) {
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          
          materials.forEach((material: any) => {
            // Skip rubber, window, glass materials
            const skipMaterials = ['rubber', 'window', 'glass', 'tire', 'wheel', 'rim', 'light', 'headlight', 'taillight'];
            const materialName = (material.name || '').toLowerCase();
            const shouldSkip = skipMaterials.some(skip => materialName.includes(skip));
            
            // Update all other materials (paint, coat, body, etc.) to car color
            if (!shouldSkip && material.color) {
              material.color.set(carCoatColorObj);
              material.needsUpdate = true;
            }
          });
        }
      });
    }
  }

  setBigSpotLight() {
    this.scene.background = new THREE.Color(0x000000); // Darkest black
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const material = new THREE.MeshPhongMaterial({
      side: THREE.DoubleSide,
      color: 0x000000, // Darkest black
      emissive: 0x000000 // No emission
    });
    const floorGeometry = new THREE.PlaneGeometry(200, 200);
    const floorMesh = new THREE.Mesh(floorGeometry, material);
    floorMesh.rotation.x = Math.PI / 2;
    floorMesh.receiveShadow = true;
    floorMesh.position.set(0, -1.02, 0);
    this.scene.add(floorMesh);

    const bigSpotLight = new THREE.SpotLight(0xffffff, 2);
    bigSpotLight.angle = Math.PI / 8;
    bigSpotLight.penumbra = 0.2;
    bigSpotLight.decay = 2;
    bigSpotLight.distance = 30;
    bigSpotLight.position.set(0, 10, 0);
    bigSpotLight.target.position.set(0, 0, this.modelZ);
    this.scene.add(bigSpotLight.target);
    this.scene.add(bigSpotLight);
  }

  createContactShadow() {
    // Shader definitions
    const HorizontalBlurShader = {
      uniforms: {
        'tDiffuse': { value: null },
        'h': { value: 1.0 / 256.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float h;
        varying vec2 vUv;
        void main() {
          vec4 sum = vec4(0.0);
          sum += texture2D(tDiffuse, vec2(vUv.x - 4.0 * h, vUv.y)) * 0.051;
          sum += texture2D(tDiffuse, vec2(vUv.x - 3.0 * h, vUv.y)) * 0.0918;
          sum += texture2D(tDiffuse, vec2(vUv.x - 2.0 * h, vUv.y)) * 0.12245;
          sum += texture2D(tDiffuse, vec2(vUv.x - 1.0 * h, vUv.y)) * 0.1531;
          sum += texture2D(tDiffuse, vec2(vUv.x, vUv.y)) * 0.1633;
          sum += texture2D(tDiffuse, vec2(vUv.x + 1.0 * h, vUv.y)) * 0.1531;
          sum += texture2D(tDiffuse, vec2(vUv.x + 2.0 * h, vUv.y)) * 0.12245;
          sum += texture2D(tDiffuse, vec2(vUv.x + 3.0 * h, vUv.y)) * 0.0918;
          sum += texture2D(tDiffuse, vec2(vUv.x + 4.0 * h, vUv.y)) * 0.051;
          gl_FragColor = sum;
        }`
    };

    const VerticalBlurShader = {
      uniforms: {
        'tDiffuse': { value: null },
        'v': { value: 1.0 / 256.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float v;
        varying vec2 vUv;
        void main() {
          vec4 sum = vec4(0.0);
          sum += texture2D(tDiffuse, vec2(vUv.x, vUv.y - 4.0 * v)) * 0.051;
          sum += texture2D(tDiffuse, vec2(vUv.x, vUv.y - 3.0 * v)) * 0.0918;
          sum += texture2D(tDiffuse, vec2(vUv.x, vUv.y - 2.0 * v)) * 0.12245;
          sum += texture2D(tDiffuse, vec2(vUv.x, vUv.y - 1.0 * v)) * 0.1531;
          sum += texture2D(tDiffuse, vec2(vUv.x, vUv.y)) * 0.1633;
          sum += texture2D(tDiffuse, vec2(vUv.x, vUv.y + 1.0 * v)) * 0.1531;
          sum += texture2D(tDiffuse, vec2(vUv.x, vUv.y + 2.0 * v)) * 0.12245;
          sum += texture2D(tDiffuse, vec2(vUv.x, vUv.y + 3.0 * v)) * 0.0918;
          sum += texture2D(tDiffuse, vec2(vUv.x, vUv.y + 4.0 * v)) * 0.051;
          gl_FragColor = sum;
        }`
    };

    const renderTarget = new THREE.WebGLRenderTarget(256, 256);
    renderTarget.texture.generateMipmaps = false;

    const renderTargetBlur = new THREE.WebGLRenderTarget(256, 256);
    renderTargetBlur.texture.generateMipmaps = false;

    const shadowCamera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0, 10);
    shadowCamera.rotation.x = Math.PI / 2;
    this.shadowGroup.add(shadowCamera);

    const planeGeometry = new PlaneGeometry(10, 10);
    planeGeometry.rotateX(Math.PI / 2);

    const planeMaterial = new THREE.MeshBasicMaterial({
      map: renderTarget.texture,
      opacity: 1,
      transparent: true,
      depthWrite: false,
    });
    const plane = new THREE.Mesh(planeGeometry, planeMaterial);
    plane.renderOrder = 1;
    plane.scale.y = -1;
    this.shadowGroup.add(plane);

    const blurPlane = new THREE.Mesh(planeGeometry);
    blurPlane.visible = false;
    this.shadowGroup.add(blurPlane);

    const fillPlaneMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      opacity: 0,
      transparent: true,
      depthWrite: false,
    });
    const fillPlane = new THREE.Mesh(planeGeometry, fillPlaneMaterial);
    fillPlane.rotateX(Math.PI);
    this.shadowGroup.add(fillPlane);

    const depthMaterial = new THREE.MeshDepthMaterial();
    depthMaterial.userData['darkness'] = { value: 1 };
    depthMaterial.onBeforeCompile = function(shader: any) {
      shader.uniforms.darkness = depthMaterial.userData['darkness'];
      shader.fragmentShader = shader.fragmentShader.replace(
        'gl_FragColor = vec4(vec3(1.0 - fragCoordZ), opacity);',
        'gl_FragColor = vec4(vec3(0.0), (1.0 - fragCoordZ) * darkness);'
      );
    };
    depthMaterial.depthTest = false;
    depthMaterial.depthWrite = false;

    const horizontalBlurMaterial = new THREE.ShaderMaterial(HorizontalBlurShader);
    horizontalBlurMaterial.depthTest = false;

    const verticalBlurMaterial = new THREE.ShaderMaterial(VerticalBlurShader);
    verticalBlurMaterial.depthTest = false;

    const blurShadow = (amount: number) => {
      blurPlane.visible = true;
      blurPlane.material = horizontalBlurMaterial;
      horizontalBlurMaterial.uniforms['tDiffuse'].value = renderTarget.texture;
      horizontalBlurMaterial.uniforms['h'].value = (amount * 1) / 256;
      this.renderer.setRenderTarget(renderTargetBlur);
      this.renderer.render(blurPlane, shadowCamera);
      blurPlane.material = verticalBlurMaterial;
      verticalBlurMaterial.uniforms['tDiffuse'].value = renderTargetBlur.texture;
      verticalBlurMaterial.uniforms['v'].value = (amount * 1) / 256;
      this.renderer.setRenderTarget(renderTarget);
      this.renderer.render(blurPlane, shadowCamera);
      blurPlane.visible = false;
    };

    const initialBackground = this.scene.background;
    this.scene.background = null;
    const initialOverrideMaterial = this.scene.overrideMaterial;
    this.scene.overrideMaterial = depthMaterial;
    const initialClearAlpha = this.renderer.getClearAlpha();
    this.renderer.setClearAlpha(0);
    this.renderer.setRenderTarget(renderTarget);
    this.renderer.render(this.scene, shadowCamera);
    this.scene.overrideMaterial = null;
    blurShadow(3);
    blurShadow(3 * 0.4);
    this.renderer.setRenderTarget(null);
    this.renderer.setClearAlpha(initialClearAlpha);
    this.scene.background = initialBackground;
    this.scene.overrideMaterial = initialOverrideMaterial;
  }

  setContactShadow() {
    this.shadowGroup.position.set(0, -1.01, this.modelZ);
    this.shadowGroup.rotation.set(0, Math.PI / 2, 0);
    this.scene.add(this.shadowGroup);
    this.createContactShadow();
  }

  addControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.addEventListener('start', () => this.cameraMoveLock = true);
    this.controls.addEventListener('end', () => this.cameraMoveLock = false);
  }

  setEnvironment(scene: THREE.Scene, resolution = 256, frames = 1, near = 1, far = 1000) {
    const fbo = new THREE.WebGLCubeRenderTarget(resolution);
    fbo.texture.type = THREE.HalfFloatType;
    this.cubeCamera = new THREE.CubeCamera(near, far, fbo);
    this.virtualScene.add(this.cubeCamera);

    // Virtual lights - exact from original
    const topLight = this.generateVirtualLight({
      intensity: 0.75,
      scale: [10, 10, 1],
      position: [0, 5, -9],
      rotation: [Math.PI / 2, 0, 0]
    });

    const leftTopLight = this.generateVirtualLight({
      intensity: 4,
      scale: [20, 0.1, 1],
      position: [-5, 1, -1],
      rotation: [0, Math.PI / 2, 0]
    });

    const leftBottomLight = this.generateVirtualLight({
      intensity: 1,
      scale: [20, 0.5, 1],
      position: [-5, -1, -1],
      rotation: [0, Math.PI / 2, 0]
    });

    const rightTopLight = this.generateVirtualLight({
      intensity: 1,
      scale: [20, 1, 1],
      position: [10, 1, 0],
      rotation: [0, -Math.PI / 2, 0]
    });

    const floatLight = this.generateVirtualLight({
      form: 'ring',
      color: this.backLightColor, // Use class property for background light color
      intensity: 1,
      scale: 10,
      position: [-15, 4, -18],
      target: [0, 0, 0]
    });

    this.virtualScene.add(topLight);
    this.virtualScene.add(leftTopLight);
    this.virtualScene.add(leftBottomLight);
    this.virtualScene.add(rightTopLight);
    this.virtualScene.add(floatLight);

    scene.environment = fbo.texture;

    // Create custom material for background - simplified version
    const createCustomMaterial = (colorA: string = this.backLightColor) => {
      // Simplified material - using basic shader material
      const material = new THREE.ShaderMaterial({
        uniforms: {
          colorA: { value: new THREE.Color(colorA) },
          colorB: { value: new THREE.Color('#000000') },
          near: { value: 0 },
          far: { value: 300 },
          origin: { value: new THREE.Vector3(100, 100, 100) }
        },
        vertexShader: `
          varying vec3 vWorldPosition;
          void main() {
            vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 colorA;
          uniform vec3 colorB;
          uniform float near;
          uniform float far;
          uniform vec3 origin;
          varying vec3 vWorldPosition;
          void main() {
            vec3 base = origin;
            float dist = length(vWorldPosition - base);
            float dep = (dist - near) / (far - near);
            vec3 depth = mix(colorB, colorA, 1.0 - clamp(dep, 0.0, 1.0));
            gl_FragColor = vec4(depth, 0.5);
          }
        `,
        side: THREE.BackSide
      });
      return material;
    };

    const geometry = new THREE.SphereGeometry(1, 64, 64);
    const material = createCustomMaterial(this.backLightColor);
    this.virtualBackgroundMesh = new THREE.Mesh(geometry, material);
    this.virtualBackgroundMesh.scale.set(100, 100, 100);
    this.virtualScene.add(this.virtualBackgroundMesh);

    // Animate float light
    this.floatMesh(floatLight, 5, 2, 2);

    // Update cube camera
    let count = 1;
    const virtualRender = () => {
      if (frames === Infinity || count < frames) {
        if (this.cubeCamera) {
          this.cubeCamera.update(this.renderer, this.virtualScene);
        }
        count++;
      }
      requestAnimationFrame(virtualRender);
    };
    virtualRender();
  }

  setMovingSpot(virtualScene: THREE.Scene) {
    const groupWrap = new THREE.Group();
    const group = new THREE.Group();
    const clock = new THREE.Clock();

    const positions = [2, 0, 2, 0, 2, 0, 2, 0];
    positions.forEach((x, i) => {
      const circleLight = this.generateVirtualLight({
        form: 'circle',
        intensity: 4,
        scale: [3, 1, 1],
        position: [x, 4, i * 4]
      });
      circleLight.rotation.set(Math.PI / 2, 0, 0);
      group.add(circleLight);
    });

    groupWrap.add(group);
    groupWrap.rotation.set(0, 0.5, 0);
    virtualScene.add(groupWrap);

    // Animate spot
    const spotAnimate = () => {
      group.position.z += clock.getDelta() * 15;
      if (group.position.z > 60) {
        group.position.z = -60;
      }
      requestAnimationFrame(spotAnimate);
    };
    spotAnimate();
  }

  floatMesh(object: THREE.Object3D, speed = 1, rotationIntensity = 1, floatIntensity = 1) {
    const t = this.offset + this.clock.getElapsedTime();
    object.rotation.x = (Math.cos((t / 4) * speed) / 8) * rotationIntensity;
    object.rotation.y = (Math.sin((t / 4) * speed) / 8) * rotationIntensity;
    object.rotation.z = (Math.sin((t / 4) * speed) / 20) * rotationIntensity;
    object.position.y = (Math.sin((t / 4) * speed) / 10) * floatIntensity;
    requestAnimationFrame(() => {
      this.floatMesh(object, speed, rotationIntensity, floatIntensity);
    });
  }


  autoRender() {
    let frameCount = 0;
    const render = () => {
      if (!this.renderer || !this.scene || !this.camera) {
        console.warn('Renderer, scene, or camera missing in render loop');
        return;
      }
      
      if (this.controls) {
        this.controls.update();
      }
      
      // Always render - this is critical!
      this.renderer.render(this.scene, this.camera);
      
      // Log every 60 frames (once per second at 60fps)
      frameCount++;
      if (frameCount % 60 === 0) {
        console.log(`Rendering frame ${frameCount}, scene children: ${this.scene.children.length}, model exists: ${!!this.model}`);
      }
      
      this.animationId = requestAnimationFrame(render);
    };
    render();
    console.log('Auto render loop started');
  }

  // Exact camera animation from original
  setCameraAnimate() {
    const vector = new THREE.Vector3();

    const animate = () => {
      if (this.cameraMoveLock) {
        if (this.cameraAnimationId) {
          cancelAnimationFrame(this.cameraAnimationId);
        }
        this.cameraAnimationId = requestAnimationFrame(animate);
        return;
      }

      const t = this.clock.getElapsedTime();
      const theta = t / 6;

      const newx = 14 * Math.sin(theta) - 6;
      const newy = 14 * Math.cos(theta) - 6;
      
      this.cameraX = newx < -10 ? this.cameraX : newx;
      this.cameraZ = newy < -10 ? this.cameraZ : newy;

      this.camera.position.lerp(vector.set(this.cameraX, 0.5, this.cameraZ), 0.05);
      if (this.model?.scene) {
        this.camera.lookAt(this.model.scene.position);
      }

      this.cameraAnimationId = requestAnimationFrame(animate);
    };

    animate();
  }

  listenPageSizeChange() {
    this.resizeHandler = () => {
      const width = this.threeContainer?.nativeElement?.clientWidth || window.innerWidth;
      const height = this.threeContainer?.nativeElement?.clientHeight || window.innerHeight;
      
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    };
    window.addEventListener('resize', this.resizeHandler);
  }


  initAnimations() {
    // Hero section entrance animation - smoother
    const heroTl = gsap.timeline();
    heroTl.from('.hero-title', {
      opacity: 0,
      y: 50,
      duration: 1.2,
      ease: 'power4.out'
    })
    .from('.hero-subtitle', {
      opacity: 0,
      y: 30,
      duration: 1,
      ease: 'power3.out'
    }, '-=0.6')
    .from('.hero-form', {
      opacity: 0,
      y: 30,
      scale: 0.95,
      duration: 1,
      ease: 'back.out(1.2)'
    }, '-=0.4')
    .from('.hero-badge', {
      opacity: 0,
      scale: 0.8,
      duration: 0.6,
      stagger: 0.15,
      ease: 'back.out(1.5)'
    }, '-=0.6');

    // Animated text effect - smoother bounce
    gsap.to('.animated-text', {
      y: -5,
      duration: 2,
      yoyo: true,
      repeat: -1,
      ease: 'sine.inOut'
    });
    
    // Horizontal scroll for cities section
    this.initCitiesHorizontalScroll();

    // How It Works - Stagger animation
    gsap.utils.toArray('.how-it-works-card').forEach((card: any, i: number) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 60,
        scale: 0.8,
        duration: 0.8,
        delay: i * 0.2,
        ease: 'back.out(1.7)'
      });
    });

    // Latest Trips animations will be handled in initTripAnimations after data loads

    // Testimonials - Parallax and fade - smoother
    gsap.utils.toArray('.testimonial-card').forEach((card: any, i: number) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top 80%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        y: 40,
        scale: 0.9,
        duration: 0.9,
        delay: i * 0.12,
        ease: 'power3.out'
      });

      // Parallax effect on scroll - smoother
      gsap.to(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.5
        },
        y: i % 2 === 0 ? -30 : 30,
        opacity: 0.7,
        ease: 'power1.inOut'
      });
    });

    // Services - Split text animation - smoother
    gsap.utils.toArray('.service-card').forEach((card: any, i: number) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        rotationY: i % 2 === 0 ? -15 : 15,
        transformOrigin: 'center center',
        duration: 1,
        delay: i * 0.08,
        ease: 'power3.out'
      });

      // Hover animation - smoother
      card.addEventListener('mouseenter', () => {
        gsap.to(card, {
          scale: 1.05,
          y: -10,
          duration: 0.4,
          ease: 'power2.out'
        });
      });

      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          scale: 1,
          y: 0,
          duration: 0.4,
          ease: 'power2.out'
        });
      });
    });

    // Trust & Safety - Fade in with scale
    gsap.utils.toArray('.trust-card').forEach((card: any, i: number) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        scale: 0.5,
        rotation: 180,
        duration: 0.6,
        delay: i * 0.1,
        ease: 'back.out(2)'
      });
    });

    // Statistics - Counter animation with ScrollTrigger
    const animateCounter = (selector: string, target: number, delay: number = 0) => {
      const element = document.querySelector(selector);
      if (!element) return;
      
      const obj = { value: 0 };
      gsap.to(obj, {
        value: target,
        duration: 2.5,
        delay: delay,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: element,
          start: 'top 85%',
          toggleActions: 'play none none none',
          once: true
        },
        onUpdate: () => {
          element.textContent = Math.round(obj.value) + '+';
        }
      });
    };

    // Animate each stat with delay
    setTimeout(() => {
      animateCounter('.stat-users', this.stats.users || 0, 0);
      animateCounter('.stat-trips', this.stats.trips || 0, 0.2);
      animateCounter('.stat-reservations', this.stats.reservations || 0, 0.4);
      animateCounter('.stat-cities', this.stats.cities || 0, 0.6);
    }, 100);

    // Driver Section - Slide in from right
    gsap.from('.driver-content', {
      scrollTrigger: {
        trigger: '.driver-content',
        start: 'top 80%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      x: 100,
      duration: 1,
      ease: 'power3.out'
    });

    gsap.from('.driver-image', {
      scrollTrigger: {
        trigger: '.driver-image',
        start: 'top 80%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      x: -100,
      scale: 0.8,
      duration: 1,
      ease: 'power3.out'
    });

    // FAQ - Accordion animation
    gsap.utils.toArray('.faq-item').forEach((item: any, i: number) => {
      gsap.from(item, {
        scrollTrigger: {
          trigger: item,
          start: 'top 90%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        x: -30,
        duration: 0.5,
        delay: i * 0.1,
        ease: 'power2.out'
      });
    });

    // Contact section - Split animation
    gsap.from('.contact-info', {
      scrollTrigger: {
        trigger: '.contact-info',
        start: 'top 85%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      x: -50,
      duration: 0.8,
      ease: 'power3.out'
    });

    gsap.from('.contact-form', {
      scrollTrigger: {
        trigger: '.contact-form',
        start: 'top 85%',
        toggleActions: 'play none none none'
      },
      opacity: 0,
      x: 50,
      duration: 0.8,
      ease: 'power3.out'
    });

    // Back to top button animation
    gsap.from('.back-to-top', {
      opacity: 0,
      scale: 0,
      rotation: 180,
      duration: 0.5,
      ease: 'back.out(2)'
    });

    // Header scroll animation
    gsap.to('header', {
      scrollTrigger: {
        trigger: 'header',
        start: '100px top',
        end: '200px top',
        scrub: true
      },
      backgroundColor: 'rgba(255, 255, 255, 0.98)',
      backdropFilter: 'blur(10px)',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
    });

    // Smooth parallax for hero background
    gsap.to('.hero-section', {
      scrollTrigger: {
        trigger: '.hero-section',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      },
      backgroundPosition: '50% 100%',
      ease: 'none'
    });
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.showBackToTop = window.scrollY > 400;
  }

  scrollToTop() {
    // Smooth scroll with GSAP animation
    const startScroll = window.pageYOffset;
    const targetScroll = 0;
    const duration = 1000;
    const startTime = performance.now();

    const animateScroll = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (ease-in-out cubic)
      const ease = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      
      const currentScroll = startScroll + (targetScroll - startScroll) * ease;
      window.scrollTo(0, currentScroll);

      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      }
    };

    requestAnimationFrame(animateScroll);
  }

  scrollToSection(id: string) {
    const element = document.getElementById(id);
    if (element) {
      const yOffset = 100;
      const targetY = element.getBoundingClientRect().top + window.pageYOffset - yOffset;
      const startScroll = window.pageYOffset;
      const duration = 1000;
      const startTime = performance.now();

      const animateScroll = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function (ease-in-out cubic)
        const ease = progress < 0.5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;
        
        const currentScroll = startScroll + (targetY - startScroll) * ease;
        window.scrollTo(0, currentScroll);

        if (progress < 1) {
          requestAnimationFrame(animateScroll);
        }
      };

      requestAnimationFrame(animateScroll);
    }
  }

  loadCities() {
    this.apiService.get<any[]>('assets/cities.json').subscribe({
      next: (data) => {
        this.cities = data;
        this.filteredDepartCities = data.slice(0, 100);
        this.filteredArriveCities = data.slice(0, 100);
      },
    });
  }

  filterCities(type: string, event: any) {
    const value = event.target.value.toLowerCase();
    const filtered = this.cities.filter(city =>
      city.city.toLowerCase().includes(value)
    ).slice(0, 50);
    
    if (type === 'depart') {
      this.filteredDepartCities = filtered;
    } else {
      this.filteredArriveCities = filtered;
    }
  }

  loadLatestTrips() {
    this.tripsService.getLatestTrips(6).subscribe({
      next: (trips) => {
        this.latestTrips = trips;
        // Debug: Log trip cities to see what we're working with
        console.log('Latest trips loaded:', trips.map(t => ({ id: t.id, villeDepart: t.villeDepart, villeArrive: t.villeArrive })));
        // Re-initialize animations after trips load
        setTimeout(() => {
          this.initTripAnimations();
        }, 200);
      },
    });
  }

  initCitiesHorizontalScroll() {
    setTimeout(() => {
      const citiesContainer = document.querySelector('.cities-container');
      const citiesSection = document.querySelector('.cities-section');
      
      if (!citiesContainer || !citiesSection) {
        return;
      }

      const cards = citiesContainer.querySelectorAll('.city-card');
      if (cards.length === 0) {
        return;
      }

      const totalWidth = Array.from(cards).reduce((sum: number, card: any) => {
        return sum + card.offsetWidth + 32; // 32px for gap
      }, 0);

      // Create ScrollTrigger for horizontal scroll
      const scrollTween = gsap.to(citiesContainer, {
        x: -(totalWidth / 2),
        ease: 'none',
        scrollTrigger: {
          trigger: citiesSection,
          start: 'top top',
          end: () => `+=${totalWidth / 2}`,
          scrub: 1.5,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });

      // Animate city cards on scroll
      cards.forEach((card: any, i: number) => {
        gsap.from(card, {
          scrollTrigger: {
            trigger: citiesSection,
            start: 'top 80%',
            toggleActions: 'play none none none'
          },
          opacity: 0,
          y: 60,
          scale: 0.8,
          duration: 1,
          delay: i * 0.1,
          ease: 'power3.out'
        });

        // Parallax effect on individual cards
        gsap.to(card, {
          scrollTrigger: {
            trigger: citiesSection,
            start: 'top top',
            end: () => `+=${totalWidth / 2}`,
            scrub: 1,
            containerAnimation: scrollTween as any
          },
          y: (i % 3) * -20,
          rotation: (i % 2 === 0 ? 1 : -1) * 2,
          ease: 'power1.inOut'
        });
      });
    }, 300);
  }

  initTripAnimations() {
    // Latest Trips - Stagger animation (run after data loads) - smoother
    gsap.utils.toArray('.trip-card').forEach((card: any, i: number) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          toggleActions: 'play none none none',
          refreshPriority: -1
        },
        opacity: 0,
        x: i % 2 === 0 ? -50 : 50,
        rotation: i % 2 === 0 ? -5 : 5,
        duration: 0.9,
        delay: i * 0.08,
        ease: 'power3.out'
      });
    });
  }

  loadStats() {
    this.stats = { users: 1000, trips: 500, reservations: 2000, cities: 100 };
  }

  startTextAnimation() {
    const texts = ['Voyage!', 'Aventure!', 'Confort!', 'Économie!'];
    let index = 0;
    setInterval(() => {
      this.animatedText = texts[index];
      index = (index + 1) % texts.length;
    }, 3000);
  }

  onSearch() {
    if (this.searchForm.valid) {
      const searchData = this.searchForm.value;
      if (this.authService.isAuthenticated()) {
        this.router.navigate(['/dashboard'], { queryParams: searchData });
      } else {
        Swal.fire({
          icon: 'info',
          title: 'Connexion requise',
          text: 'Veuillez vous connecter pour rechercher des trajets',
          confirmButtonText: 'Se connecter',
          showCancelButton: true,
        }).then((result) => {
          if (result.isConfirmed) {
            this.router.navigate(['/auth/login']);
          }
        });
      }
    }
  }

  onContactSubmit() {
    if (this.contactForm.valid) {
      this.isSubmittingContact = true;
      this.contactService.createContact(this.contactForm.value).subscribe({
        next: () => {
          this.isSubmittingContact = false;
          Swal.fire({
            icon: 'success',
            title: 'Message envoyé!',
            text: 'Votre message a été envoyé avec succès. Nous vous répondrons sous 24h.',
            confirmButtonColor: '#3085d6',
          });
          this.contactForm.reset();
        },
        error: () => {
          this.isSubmittingContact = false;
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: 'Une erreur est survenue. Veuillez réessayer.',
            confirmButtonColor: '#3085d6',
          });
        },
      });
    }
  }

  viewTripDetails(id: number) {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard/trajet', id]);
    } else {
      this.router.navigate(['/auth/login']);
    }
  }

  reserveTrip(id: number) {
    this.router.navigate(['/dashboard/trajet', id]);
  }

  toggleFaq(id: number) {
    const faq = this.faqs.find(f => f.id === id);
    if (faq) {
      faq.open = !faq.open;
    }
  }

  navigateToLogin() {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    } else {
      this.router.navigate(['/auth/login']);
    }
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
  }

  // Update car body color dynamically
  updateCarColor(newColor: string) {
    this.carCoatColor = newColor;
    if (this.model?.materials?.coat) {
      this.model.materials.coat.color.set(newColor);
      this.model.materials.coat.needsUpdate = true;
    }
    if (this.model?.materials?.paint) {
      this.model.materials.paint.color.set(newColor);
      this.model.materials.paint.needsUpdate = true;
    }
    // Also update all mesh materials
    if (this.model?.scene) {
      const newColorObj = new THREE.Color(newColor);
      this.model.scene.traverse((child: any) => {
        if (child.isMesh && child.material) {
          const materials = Array.isArray(child.material) ? child.material : [child.material];
          materials.forEach((material: any) => {
            const skipMaterials = ['rubber', 'window', 'glass', 'tire', 'wheel', 'rim', 'light', 'headlight', 'taillight'];
            const materialName = (material.name || '').toLowerCase();
            const shouldSkip = skipMaterials.some(skip => materialName.includes(skip));
            if (!shouldSkip && material.color) {
              material.color.set(newColorObj);
              material.needsUpdate = true;
            }
          });
        }
      });
    }
  }

  // Update background/environment light color dynamically
  updateBackLightColor(newColor: string) {
    this.backLightColor = newColor;
    if (this.virtualBackgroundMesh) {
      // Recreate the material with new color
      const geometry = new THREE.SphereGeometry(1, 64, 64);
      const material = this.createCustomMaterial(newColor);
      this.virtualBackgroundMesh.material = material;
      this.virtualBackgroundMesh.material.needsUpdate = true;
      // Update the environment cube camera
      if (this.cubeCamera) {
        this.cubeCamera.update(this.renderer, this.virtualScene);
      }
    }
    // Update floatLight color if it exists
    this.virtualScene.traverse((child: any) => {
      if (child.material && child.material.color && child.userData?.isFloatLight) {
        child.material.color.set(newColor);
        child.material.needsUpdate = true;
      }
    });
  }

  // Helper method to create custom material (extracted from setEnvironment for reuse)
  private createCustomMaterial(colorA: string) {
    const material = new THREE.ShaderMaterial({
      uniforms: {
        colorA: { value: new THREE.Color(colorA) },
        colorB: { value: new THREE.Color('#000000') },
        near: { value: 0 },
        far: { value: 300 },
        origin: { value: new THREE.Vector3(100, 100, 100) }
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 colorA;
        uniform vec3 colorB;
        uniform float near;
        uniform float far;
        uniform vec3 origin;
        varying vec3 vWorldPosition;
        void main() {
          vec3 base = origin;
          float dist = length(vWorldPosition - base);
          float dep = (dist - near) / (far - near);
          vec3 depth = mix(colorB, colorA, 1.0 - clamp(dep, 0.0, 1.0));
          gl_FragColor = vec4(depth, 0.5);
        }
      `,
      side: THREE.BackSide
    });
    return material;
  }
}

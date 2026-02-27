import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-admin-contact',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="max-w-7xl mx-auto">
      <h1 class="text-4xl font-bold mb-8">Boîte de réception Contact</h1>

      <div class="space-y-4">
        @if (contacts.length > 0) {
          @for (contact of contacts; track contact.id) {
            <div class="bg-white rounded-lg shadow-lg p-6">
              <div class="flex justify-between items-start mb-4">
                <div>
                  <h3 class="text-xl font-bold">{{ contact.nomComplet }}</h3>
                  <p class="text-blue-600 font-semibold">{{ contact.sujet }}</p>
                  <p class="text-sm text-gray-500">{{ contact.emailContact }}</p>
                </div>
                <button
                  (click)="markAsHandled(contact.id)"
                  class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm"
                >
                  Marquer comme traité
                </button>
              </div>
              <p class="text-gray-700">{{ contact.messageContact }}</p>
            </div>
          }
        } @else {
          <div class="text-center py-16">
            <p class="text-gray-600 text-xl">Aucun message de contact</p>
          </div>
        }
      </div>
    </div>
  `,
})
export class AdminContactComponent implements OnInit {
  contacts: any[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadContacts();
  }

  loadContacts() {
    this.apiService.get<any[]>('contact').subscribe({
      next: (contacts) => {
        this.contacts = contacts;
      },
    });
  }

  markAsHandled(id: number) {
    // Implementation needed - add endpoint in backend
    alert('Fonctionnalité à implémenter');
  }
}

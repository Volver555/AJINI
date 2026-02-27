import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MessagesService } from '../../services/messages.service';
import { UsersService } from '../../services/users.service';
import { ApiService } from '../../services/api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-messagerie',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="max-w-7xl mx-auto">
      <h1 class="text-4xl font-bold mb-8">Messagerie</h1>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Compose Message -->
        <div class="lg:col-span-1 bg-white rounded-lg p-6">
          <h2 class="text-2xl font-bold mb-4">Nouveau message</h2>
          <form [formGroup]="messageForm" (ngSubmit)="onSendMessage()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium mb-2">Destinataire (email)</label>
              <input
                type="email"
                formControlName="receiverEmail"
                class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-gray-900 outline-none"
                placeholder="email@example.com"
              />
              @if (messageForm.get('receiverEmail')?.invalid && messageForm.get('receiverEmail')?.touched) {
                <p class="text-red-600 text-sm mt-1">Email invalide</p>
              }
            </div>

            <div>
              <label class="block text-sm font-medium mb-2">Sujet</label>
              <input
                type="text"
                formControlName="title"
                class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-gray-900 outline-none"
              />
              @if (messageForm.get('title')?.invalid && messageForm.get('title')?.touched) {
                <p class="text-red-600 text-sm mt-1">Le sujet est requis</p>
              }
            </div>

            <div>
              <label class="block text-sm font-medium mb-2">Message</label>
              <textarea
                rows="5"
                formControlName="content"
                class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-gray-900 outline-none"
              ></textarea>
              @if (messageForm.get('content')?.invalid && messageForm.get('content')?.touched) {
                <p class="text-red-600 text-sm mt-1">Le message est requis</p>
              }
            </div>

            <button
              type="submit"
              [disabled]="messageForm.invalid || isSending"
              class="w-full bg-gray-900 text-white py-3 rounded-lg hover:bg-black transition disabled:opacity-50"
            >
              {{ isSending ? 'Envoi...' : 'Envoyer' }}
            </button>
          </form>
        </div>

        <!-- Messages List -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Tabs -->
          <div class="bg-white rounded-lg">
            <div class="flex border-b">
              <button
                (click)="activeTab = 'received'"
                [class]="'flex-1 px-6 py-4 font-semibold transition ' + (activeTab === 'received' ? 'bg-gray-100 text-gray-900 border-b-2 border-gray-900' : 'text-gray-600 hover:bg-gray-50')"
              >
                <i class="fas fa-inbox mr-2"></i>Reçus ({{ receivedMessages.length }})
              </button>
              <button
                (click)="activeTab = 'sent'"
                [class]="'flex-1 px-6 py-4 font-semibold transition ' + (activeTab === 'sent' ? 'bg-gray-100 text-gray-900 border-b-2 border-gray-900' : 'text-gray-600 hover:bg-gray-50')"
              >
                <i class="fas fa-paper-plane mr-2"></i>Envoyés ({{ sentMessages.length }})
              </button>
            </div>

            <!-- Received Messages -->
            @if (activeTab === 'received') {
              <div class="p-6">
                @if (receivedMessages.length > 0) {
                  <div class="space-y-4">
                    @for (message of receivedMessages; track message.id) {
                      <div class="border-l-4 border-gray-900 pl-4 py-3 bg-gradient-to-r from-gray-50 to-white rounded-lg transition cursor-pointer"
                           (click)="openMessageDetail(message, 'received')">
                        <div class="flex justify-between items-start mb-2">
                          <div class="flex-1">
                            <div class="flex items-center gap-3 mb-2">
                              <img
                                [src]="getAvatarUrl(message.sender, '111827', 'fff')"
                                alt="Profile"
                                class="w-10 h-10 rounded-full object-cover border-2 border-gray-900"
                              />
                              <div>
                                <p class="font-semibold text-gray-900">{{ message.sender?.nom }} {{ message.sender?.prenom }}</p>
                                <p class="text-xs text-gray-500">{{ message.sender?.email }}</p>
                              </div>
                            </div>
                            <p class="font-bold text-gray-900 mb-1">{{ message.title }}</p>
                            <p class="text-sm text-gray-600 line-clamp-2">{{ message.content }}</p>
                            <p class="text-xs text-gray-500 mt-2">
                              <i class="fas fa-clock mr-1"></i>{{ formatDate(message.messageDate) }}
                            </p>
                          </div>
                          <button
                            (click)="deleteMessage(message.id); $event.stopPropagation()"
                            class="text-red-600 hover:text-red-800 ml-4 p-2 hover:bg-red-50 rounded transition"
                            title="Supprimer"
                          >
                            <i class="fas fa-trash"></i>
                          </button>
                        </div>
                      </div>
                    }
                  </div>
                } @else {
                  <div class="text-center py-12">
                    <i class="fas fa-inbox text-gray-300 text-5xl mb-4"></i>
                    <p class="text-gray-600 text-lg">Aucun message reçu</p>
                    <p class="text-sm text-gray-500 mt-2">Vous recevrez des messages ici</p>
                  </div>
                }
              </div>
            }

            <!-- Sent Messages -->
            @if (activeTab === 'sent') {
              <div class="p-6">
                @if (sentMessages.length > 0) {
                  <div class="space-y-4">
                    @for (message of sentMessages; track message.id) {
                      <div class="border-l-4 border-gray-900 pl-4 py-3 bg-gradient-to-r from-gray-50 to-white rounded-lg transition">
                        <div class="flex justify-between items-start mb-2">
                          <div class="flex-1">
                            <div class="flex items-center gap-3 mb-2">
                              <img
                                [src]="getAvatarUrl(message.receiver, '111827', 'fff')"
                                alt="Profile"
                                class="w-10 h-10 rounded-full object-cover border-2 border-gray-900"
                              />
                              <div>
                                <p class="font-semibold text-gray-900">À: {{ message.receiver?.nom }} {{ message.receiver?.prenom }}</p>
                                <p class="text-xs text-gray-500">{{ message.receiver?.email }}</p>
                              </div>
                            </div>
                            <p class="font-bold text-gray-900 mb-1">{{ message.title }}</p>
                            <p class="text-sm text-gray-600 line-clamp-2">{{ message.content }}</p>
                            <p class="text-xs text-gray-500 mt-2">
                              <i class="fas fa-clock mr-1"></i>{{ formatDate(message.messageDate) }}
                            </p>
                          </div>
                          <button
                            (click)="deleteMessage(message.id)"
                            class="text-red-600 hover:text-red-800 ml-4 p-2 hover:bg-red-50 rounded transition"
                            title="Supprimer"
                          >
                            <i class="fas fa-trash"></i>
                          </button>
                        </div>
                      </div>
                    }
                  </div>
                } @else {
                  <div class="text-center py-12">
                    <i class="fas fa-paper-plane text-gray-300 text-5xl mb-4"></i>
                    <p class="text-gray-600 text-lg">Aucun message envoyé</p>
                    <p class="text-sm text-gray-500 mt-2">Envoyez votre premier message ci-contre</p>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class MessagerieComponent implements OnInit {
  messageForm: FormGroup;
  receivedMessages: any[] = [];
  sentMessages: any[] = [];
  isSending = false;
  activeTab: 'received' | 'sent' = 'received';

  constructor(
    private fb: FormBuilder,
    private messagesService: MessagesService,
    private apiService: ApiService,
  ) {
    this.messageForm = this.fb.group({
      receiverEmail: ['', [Validators.required, Validators.email]],
      title: ['', Validators.required],
      content: ['', Validators.required],
    });
  }

  ngOnInit() {
    this.loadMessages();
  }

  loadMessages() {
    this.messagesService.getReceivedMessages().subscribe({
      next: (messages) => {
        this.receivedMessages = messages;
      },
    });

    this.messagesService.getSentMessages().subscribe({
      next: (messages) => {
        this.sentMessages = messages;
      },
    });
  }

  onSendMessage() {
    if (this.messageForm.valid) {
      this.isSending = true;
      this.messagesService.sendMessage(this.messageForm.value).subscribe({
        next: () => {
          this.isSending = false;
          Swal.fire({
            icon: 'success',
            title: 'Message envoyé!',
            text: 'Votre message a été envoyé avec succès',
          });
          this.messageForm.reset();
          this.loadMessages();
        },
        error: (error) => {
          this.isSending = false;
          Swal.fire({
            icon: 'error',
            title: 'Erreur',
            text: error.error?.message || 'Erreur lors de l\'envoi du message',
          });
        },
      });
    }
  }

  deleteMessage(id: number) {
    Swal.fire({
      title: 'Supprimer ce message?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer',
    }).then((result) => {
      if (result.isConfirmed) {
        this.messagesService.deleteMessage(id).subscribe({
          next: () => {
            Swal.fire('Supprimé!', 'Le message a été supprimé', 'success');
            this.loadMessages();
          },
          error: () => {
            Swal.fire('Erreur', 'Erreur lors de la suppression', 'error');
          },
        });
      }
    });
  }

  openMessageDetail(message: any, type: 'received' | 'sent') {
    const senderName = type === 'received' 
      ? `${message.sender?.nom} ${message.sender?.prenom}` 
      : `${message.receiver?.nom} ${message.receiver?.prenom}`;
    const senderEmail = type === 'received' 
      ? message.sender?.email 
      : message.receiver?.email;

    Swal.fire({
      title: message.title,
      html: `
        <div class="text-left">
          <div class="mb-4 pb-4 border-b">
            <p class="text-sm text-gray-600 mb-1"><strong>De:</strong> ${senderName}</p>
            <p class="text-sm text-gray-600 mb-1"><strong>Email:</strong> ${senderEmail}</p>
            <p class="text-xs text-gray-500"><strong>Date:</strong> ${this.formatDate(message.messageDate)}</p>
          </div>
          <div class="text-gray-700 whitespace-pre-wrap">${message.content}</div>
        </div>
      `,
      width: '600px',
      showCloseButton: true,
      showConfirmButton: true,
      confirmButtonText: type === 'received' ? 'Répondre' : 'Fermer',
      showCancelButton: type === 'received',
      cancelButtonText: 'Fermer',
    }).then((result) => {
      if (result.isConfirmed && type === 'received') {
        this.messageForm.patchValue({
          receiverEmail: message.sender?.email,
          title: `Re: ${message.title}`,
        });
        document.querySelector('.lg\\:col-span-1')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  getAvatarUrl(user: any, bgColor: string, textColor: string): string {
    if (!user) return '';
    if (user.photo) return `${this.apiService.uploadsUrl}/${user.photo}`;
    const name = `${user.nom || ''} ${user.prenom || ''}`.trim();
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${bgColor}&color=${textColor}&size=64`;
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}

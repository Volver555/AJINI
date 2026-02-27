import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root',
})
export class MessagesService {
  constructor(private apiService: ApiService) {}

  sendMessage(message: { receiverEmail: string; title: string; content: string }): Observable<any> {
    return this.apiService.post('messages', message);
  }

  getReceivedMessages(): Observable<any[]> {
    return this.apiService.get('messages/received');
  }

  getSentMessages(): Observable<any[]> {
    return this.apiService.get('messages/sent');
  }

  deleteMessage(id: number): Observable<any> {
    return this.apiService.delete(`messages/${id}`);
  }
}

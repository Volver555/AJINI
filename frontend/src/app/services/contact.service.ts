import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';

export interface ContactDto {
  nomComplet: string;
  sujet: string;
  emailContact: string;
  messageContact: string;
}

@Injectable({
  providedIn: 'root',
})
export class ContactService {
  constructor(private apiService: ApiService) {}

  createContact(contact: ContactDto): Observable<any> {
    return this.apiService.post('contact', contact);
  }
}


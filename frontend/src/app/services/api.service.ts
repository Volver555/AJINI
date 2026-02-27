import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private apiUrl = environment.apiUrl || 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  get uploadsUrl(): string {
    return (environment as any).uploadsUrl || 'http://localhost:3000/uploads';
  }
  
  get imagesUrl(): string {
    return (environment as any).imagesUrl || 'http://localhost:3000/images';
  }
  
  get animationsUrl(): string {
    return (environment as any).animationsUrl || 'http://localhost:3000/animations';
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('access_token');
    const headers: any = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return new HttpHeaders(headers);
  }

  get<T>(endpoint: string): Observable<T> {
    if (endpoint.startsWith('assets/')) {
      return this.http.get<T>(`/${endpoint}`);
    }
    return this.http.get<T>(`${this.apiUrl}/${endpoint}`, {
      headers: this.getHeaders(),
    });
  }

  post<T>(endpoint: string, data: any): Observable<T> {
    return this.http.post<T>(`${this.apiUrl}/${endpoint}`, data, {
      headers: this.getHeaders(),
    });
  }

  put<T>(endpoint: string, data: any): Observable<T> {
    return this.http.put<T>(`${this.apiUrl}/${endpoint}`, data, {
      headers: this.getHeaders(),
    });
  }

  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(`${this.apiUrl}/${endpoint}`, {
      headers: this.getHeaders(),
    });
  }

  postFormData<T>(endpoint: string, formData: FormData): Observable<T> {
    const token = localStorage.getItem('access_token');
    const headers: any = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return this.http.post<T>(`${this.apiUrl}/${endpoint}`, formData, {
      headers: new HttpHeaders(headers),
    });
  }

  putFormData<T>(endpoint: string, formData: FormData): Observable<T> {
    const token = localStorage.getItem('access_token');
    const headers: any = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return this.http.put<T>(`${this.apiUrl}/${endpoint}`, formData, {
      headers: new HttpHeaders(headers),
    });
  }
}


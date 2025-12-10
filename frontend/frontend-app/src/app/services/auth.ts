import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

// Interfaces (ou importe de models/user.ts)
export interface User {
  id?: number;
  name: string;
  email: string;
  city: string;
  neighborhood: string;
  userType: 'adotante' | 'divulgador' | 'ambos';
  token?: string;
}

export interface LoginResponse {
  token: string;
  user: User;
  message: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  city: string;
  neighborhood: string;
  userType: 'adotante' | 'divulgador' | 'ambos';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/api';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadUserFromStorage();
  }

  // Carrega usuário do localStorage
  private loadUserFromStorage(): void {
    const savedUser = localStorage.getItem('resgataDog_user');
    if (savedUser) {
      this.currentUserSubject.next(JSON.parse(savedUser));
    }
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, { email, password })
      .pipe(
        tap(response => {
          // Salva com nomes consistentes
          localStorage.setItem('resgataDog_token', response.token);
          localStorage.setItem('resgataDog_user', JSON.stringify(response.user));
          this.currentUserSubject.next(response.user);
        })
      );
  }

  register(userData: RegisterRequest): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/auth/register`, userData);
  }

  logout(): void {
    localStorage.removeItem('resgataDog_token');
    localStorage.removeItem('resgataDog_user');
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('resgataDog_token');
  }

  getToken(): string | null {
    return localStorage.getItem('resgataDog_token');
  }

  getUserType(): string | null {
    const user = this.getCurrentUser();
    return user ? user.userType : null;
  }

  updateUserType(newType: 'adotante' | 'divulgador' | 'ambos'): void {
    const user = this.getCurrentUser();
    if (user) {
      user.userType = newType;
      localStorage.setItem('resgataDog_user', JSON.stringify(user));
      this.currentUserSubject.next(user);
    }
  }
}
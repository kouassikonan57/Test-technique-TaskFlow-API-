import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, catchError, throwError } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../../models/user.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl;
  private tokenKey = 'auth_token';
  private userSubject = new BehaviorSubject<User | null>(null);
  user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadStoredUser();
  }

  register(data: RegisterRequest): Observable<AuthResponse> {
    console.log('AuthService - Tentative d\'inscription:', data.email);
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, data).pipe(
      tap((response) => {
        console.log('AuthService - Inscription réussie');
        this.handleAuthResponse(response);
      }),
      catchError(this.handleError)
    );
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    console.log('AuthService - Tentative de connexion:', data.email);
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, data).pipe(
      tap((response) => {
        console.log('AuthService - Connexion réussie');
        this.handleAuthResponse(response);
      }),
      catchError(this.handleError)
    );
  }

  logout(): Observable<any> {
    const token = this.getToken();
    console.log('AuthService - Tentative de déconnexion, token présent:', !!token);
    
    // Si pas de token, on déconnecte directement
    if (!token) {
      console.log('AuthService - Pas de token, déconnexion locale');
      this.clearAuth();
      return new Observable(observer => {
        observer.next(null);
        observer.complete();
      });
    }

    // Appel API pour déconnecter côté serveur
    return this.http.post(`${this.apiUrl}/logout`, {}).pipe(
      tap(() => {
        console.log('AuthService - Déconnexion côté serveur réussie');
        this.clearAuth();
      }),
      catchError((error) => {
        console.error('AuthService - Erreur lors de la déconnexion côté serveur', error);
        this.clearAuth();
        return throwError(() => error);
      })
    );
  }

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem(this.tokenKey);
      console.log('AuthService - getToken:', token ? 'Token trouvé' : 'Pas de token');
      return token;
    }
    return null;
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    const isAuth = !!token;
    console.log('AuthService - isAuthenticated:', isAuth);
    return isAuth;
  }

  private handleAuthResponse(response: AuthResponse): void {
    console.log('AuthService - Sauvegarde du token');
    if (typeof window !== 'undefined' && response.token) {
      localStorage.setItem(this.tokenKey, response.token);
      this.userSubject.next(response.user);
      console.log('AuthService - Token sauvegardé:', response.token.substring(0, 20) + '...');
    }
  }

  private clearAuth(): void {
    console.log('AuthService - Nettoyage de l\'authentification');
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.tokenKey);
      this.userSubject.next(null);
    }
  }

  private loadStoredUser(): void {
    const token = this.getToken();
    if (token) {
      console.log('AuthService - Chargement de l\'utilisateur stocké');
      this.http.get<User>(`${this.apiUrl}/me`).subscribe({
        next: (user: User) => {
          console.log('AuthService - Utilisateur chargé:', user.email);
          this.userSubject.next(user);
        },
        error: (error) => {
          console.error('AuthService - Erreur chargement utilisateur:', error);
          this.clearAuth();
        }
      });
    }
  }

  private handleError(error: HttpErrorResponse) {
    console.error('AuthService - Erreur HTTP:', error.status, error.message);
    return throwError(() => error);
  }
}
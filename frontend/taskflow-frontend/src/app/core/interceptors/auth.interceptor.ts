import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.authService.getToken();
    
    // Log pour voir si le token est récupéré
    console.log('Interceptor - Token récupéré:', token ? token.substring(0, 20) + '...' : 'Aucun token');
    
    if (token) {
      // Cloner la requête et ajouter le header Authorization
      req = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
      console.log('Interceptor - Token ajouté à la requête:', req.url);
    } else {
      console.log('Interceptor - Pas de token pour:', req.url);
    }

    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Interceptor - Erreur HTTP:', error.status, error.url);
        
        if (error.status === 401) {
          console.log('Interceptor - Token expiré, redirection vers login');
          this.authService.logout().subscribe({
            next: () => this.router.navigate(['/login']),
            error: () => this.router.navigate(['/login'])
          });
        }
        return throwError(() => error);
      })
    );
  }
}
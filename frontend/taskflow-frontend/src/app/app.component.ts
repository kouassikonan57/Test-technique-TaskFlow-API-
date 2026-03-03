import { Component, AfterViewInit } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  template: `
    <div class="app-wrapper">
      <!-- Navbar collée en haut -->
      <nav class="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
        <div class="container-fluid px-4">
          <a class="navbar-brand fw-bold" routerLink="/">TaskFlow</a>
          
          <!-- Bouton hamburger avec data-bs-toggle et target -->
          <button class="navbar-toggler" type="button" 
                  data-bs-toggle="collapse" 
                  data-bs-target="#navbarNav" 
                  aria-controls="navbarNav" 
                  aria-expanded="false" 
                  aria-label="Toggle navigation">
            <span class="navbar-toggler-icon"></span>
          </button>
          
          <!-- Menu à dérouler -->
          <div class="collapse navbar-collapse" id="navbarNav">
            <ul class="navbar-nav ms-auto">
              @if (authService.isAuthenticated()) {
                <li class="nav-item">
                  <a class="nav-link px-3" routerLink="/dashboard">Dashboard</a>
                </li>
                <li class="nav-item">
                  <a class="nav-link px-3" routerLink="/projects">Projets</a>
                </li>
                <li class="nav-item">
                  <a class="nav-link px-3" (click)="confirmLogout($event)" style="cursor: pointer;">Déconnexion</a>
                </li>
              } @else {
                <li class="nav-item">
                  <a class="nav-link px-3" routerLink="/login">Connexion</a>
                </li>
                <li class="nav-item">
                  <a class="nav-link px-3" routerLink="/register">Inscription</a>
                </li>
              }
            </ul>
          </div>
        </div>
      </nav>

      <!-- Contenu principal -->
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>

      <!-- Modal de confirmation -->
      @if (showLogoutModal) {
        <div class="modal fade show" style="display: block; background: rgba(0,0,0,0.5);" tabindex="-1">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title">Confirmation</h5>
                <button type="button" class="btn-close" (click)="showLogoutModal = false"></button>
              </div>
              <div class="modal-body">
                <p>Voulez-vous vraiment vous déconnecter ?</p>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" (click)="showLogoutModal = false">Annuler</button>
                <button type="button" class="btn btn-danger" (click)="logout()">Déconnexion</button>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .app-wrapper {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    
    .navbar {
      box-shadow: 0 2px 4px rgba(0,0,0,.1);
    }
    
    .main-content {
      flex: 1;
    }
    
    .nav-link {
      transition: color 0.3s;
    }
    
    .nav-link:hover {
      color: #fff !important;
      background-color: rgba(255,255,255,0.1);
      border-radius: 4px;
    }
  `]
})
export class AppComponent {
  showLogoutModal = false;

  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  confirmLogout(event: Event): void {
    event.preventDefault();
    this.showLogoutModal = true;
  }

  logout(): void {
    this.showLogoutModal = false;
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/login']);
      },
      error: () => {
        localStorage.removeItem('auth_token');
        this.router.navigate(['/login']);
      }
    });
  }
}
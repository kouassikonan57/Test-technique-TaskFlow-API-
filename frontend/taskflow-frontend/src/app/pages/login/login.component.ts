import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="login-container">
      <div class="row g-0 h-100">
        <!-- Partie gauche avec image/degradé -->
        <div class="col-lg-6 d-none d-lg-flex flex-column align-items-center justify-content-center p-5 text-white position-relative" 
             style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
          <h1 class="display-4 fw-bold mb-4">TaskFlow</h1>
          <p class="lead text-center mb-5">Gérez vos projets et tâches en toute simplicité</p>
          <div class="mt-4">
            <p><i class="bi bi-check-circle-fill me-2"></i> Organisation optimale</p>
            <p><i class="bi bi-check-circle-fill me-2"></i> Collaboration en équipe</p>
            <p><i class="bi bi-check-circle-fill me-2"></i> Suivi en temps réel</p>
          </div>
          
          <!-- Footer dans la partie gauche -->
          <div class="position-absolute bottom-0 start-0 w-100 text-center p-3">
            <p class="mb-0 text-white-50">
              Développé par 
              <a href="https://www.facebook.com/share/1GaQPmLG4y/" 
                 target="_blank" 
                 class="text-white text-decoration-none fw-semibold hover-underline">
                KFernand
              </a>
            </p>
          </div>
        </div>

        <!-- Partie droite avec formulaire -->
        <div class="col-lg-6 d-flex flex-column align-items-center justify-content-center p-4 position-relative">
          <div class="login-form w-100" style="max-width: 400px;">
            <!-- Logo mobile -->
            <div class="text-center d-lg-none mb-4">
              <h2 class="fw-bold text-primary">TaskFlow</h2>
            </div>

            <!-- En-tête -->
            <div class="text-center mb-4">
              <h3 class="fw-bold">Bienvenue</h3>
              <p class="text-muted">Connectez-vous à votre compte</p>
            </div>

            <!-- Formulaire -->
            <form #loginForm="ngForm" (ngSubmit)="onSubmit()">
              <!-- Email -->
              <div class="mb-4">
                <label for="email" class="form-label fw-semibold">Email</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0">
                    <i class="bi bi-envelope"></i>
                  </span>
                  <input 
                    type="email" 
                    class="form-control bg-light border-start-0" 
                    id="email" 
                    name="email" 
                    [(ngModel)]="credentials.email" 
                    placeholder="votre@email.com"
                    required
                    email>
                </div>
              </div>

              <!-- Mot de passe -->
              <div class="mb-4">
                <label for="password" class="form-label fw-semibold">Mot de passe</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0">
                    <i class="bi bi-lock"></i>
                  </span>
                  <input 
                    [type]="showPassword ? 'text' : 'password'"
                    class="form-control bg-light border-start-0 border-end-0" 
                    id="password" 
                    name="password" 
                    [(ngModel)]="credentials.password" 
                    placeholder="••••••••"
                    required
                    minlength="6">
                  <button 
                    class="btn btn-light border" 
                    type="button"
                    (click)="togglePasswordVisibility()">
                    <i [class]="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
              </div>

              <!-- Bouton de connexion -->
              <button 
                type="submit" 
                class="btn btn-primary w-100 py-2 fw-semibold mb-4" 
                [disabled]="!loginForm.form.valid">
                Se connecter
              </button>

              <!-- Lien d'inscription -->
              <div class="text-center">
                <span class="text-muted">Pas encore de compte ? </span>
                <a routerLink="/register" class="text-primary text-decoration-none fw-semibold">S'inscrire</a>
              </div>
            </form>
          </div>

          <!-- Footer pour mobile -->
          <div class="d-lg-none text-center mt-5 pt-3">
            <p class="text-muted small">
              Développé par 
              <a href="https://www.facebook.com/share/1GaQPmLG4y/" 
                 target="_blank" 
                 class="text-dark text-decoration-none fw-semibold">
                KFernand
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      height: 100vh;
      width: 100vw;
      overflow: hidden;
    }
    
    .hover-underline:hover {
      text-decoration: underline !important;
    }
    
    .input-group-text {
      border-top-left-radius: 0.5rem;
      border-bottom-left-radius: 0.5rem;
    }
    
    .form-control {
      transition: all 0.3s;
    }
    
    .form-control:focus {
      box-shadow: none;
      background-color: #fff;
    }
    
    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      border-radius: 0.5rem;
      transition: transform 0.3s;
    }
    
    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    }
    
    .btn-primary:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
    
    i {
      font-size: 1.1rem;
    }
  `]
})
export class LoginComponent {
  credentials = {
    email: '',
    password: ''
  };
  showPassword = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.authService.login(this.credentials).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        console.error('Erreur de connexion', error);
        alert('Email ou mot de passe incorrect');
      }
    });
  }
}
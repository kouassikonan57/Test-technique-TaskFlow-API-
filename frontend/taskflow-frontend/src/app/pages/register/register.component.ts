import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="register-container">
      <div class="row g-0 h-100">
        <!-- Partie gauche avec image/degradé -->
        <div class="col-lg-6 d-none d-lg-flex flex-column align-items-center justify-content-center p-5 text-white position-relative" 
             style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);">
          <h1 class="display-4 fw-bold mb-4">TaskFlow</h1>
          <p class="lead text-center mb-5">Rejoignez la communauté TaskFlow</p>
          <div class="mt-4">
            <p><i class="bi bi-check-circle-fill me-2"></i> Créez vos projets</p>
            <p><i class="bi bi-check-circle-fill me-2"></i> Gérez vos tâches</p>
            <p><i class="bi bi-check-circle-fill me-2"></i> Collaborez avec votre équipe</p>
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
          <div class="register-form w-100" style="max-width: 450px;">
            <!-- Logo mobile -->
            <div class="text-center d-lg-none mb-4">
              <h2 class="fw-bold text-success">TaskFlow</h2>
            </div>

            <!-- En-tête -->
            <div class="text-center mb-4">
              <h3 class="fw-bold">Créer un compte</h3>
              <p class="text-muted">Rejoignez-nous gratuitement</p>
            </div>

            <!-- Formulaire -->
            <form #registerForm="ngForm" (ngSubmit)="onSubmit()">
              <!-- Nom -->
              <div class="mb-3">
                <label for="name" class="form-label fw-semibold">Nom</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0">
                    <i class="bi bi-person"></i>
                  </span>
                  <input 
                    type="text" 
                    class="form-control bg-light border-start-0" 
                    id="name" 
                    name="name" 
                    [(ngModel)]="userData.name" 
                    placeholder="Votre nom"
                    required>
                </div>
              </div>

              <!-- Email -->
              <div class="mb-3">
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
                    [(ngModel)]="userData.email" 
                    placeholder="votre@email.com"
                    required
                    email>
                </div>
              </div>

              <!-- Mot de passe -->
              <div class="mb-3">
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
                    [(ngModel)]="userData.password" 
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

              <!-- Confirmation -->
              <div class="mb-4">
                <label for="password_confirmation" class="form-label fw-semibold">Confirmer</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0">
                    <i class="bi bi-lock-fill"></i>
                  </span>
                  <input 
                    [type]="showConfirmPassword ? 'text' : 'password'"
                    class="form-control bg-light border-start-0 border-end-0" 
                    id="password_confirmation" 
                    name="password_confirmation" 
                    [(ngModel)]="userData.password_confirmation" 
                    placeholder="••••••••"
                    required
                    minlength="6">
                  <button 
                    class="btn btn-light border" 
                    type="button"
                    (click)="toggleConfirmPasswordVisibility()">
                    <i [class]="showConfirmPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
                  </button>
                </div>
              </div>

              <!-- Bouton d'inscription -->
              <button 
                type="submit" 
                class="btn btn-success w-100 py-2 fw-semibold mb-4" 
                [disabled]="!registerForm.form.valid">
                S'inscrire
              </button>

              <!-- Lien de connexion -->
              <div class="text-center">
                <span class="text-muted">Déjà un compte ? </span>
                <a routerLink="/login" class="text-success text-decoration-none fw-semibold">Se connecter</a>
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
    .register-container {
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
    
    .btn-success {
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
      border: none;
      border-radius: 0.5rem;
      transition: transform 0.3s;
    }
    
    .btn-success:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(17, 153, 142, 0.4);
    }
    
    .btn-success:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
    
    i {
      font-size: 1.1rem;
    }
  `]
})
export class RegisterComponent {
  userData = {
    name: '',
    email: '',
    password: '',
    password_confirmation: ''
  };
  showPassword = false;
  showConfirmPassword = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onSubmit(): void {
    this.authService.register(this.userData).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        console.error('Erreur inscription', error);
        if (error.error?.errors) {
          const messages = Object.values(error.error.errors).flat().join('\n');
          alert('Erreur:\n' + messages);
        } else {
          alert("Erreur lors de l'inscription");
        }
      }
    });
  }
}
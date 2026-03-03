import { Component, OnInit, ChangeDetectorRef } from '@angular/core'; // ← AJOUTE ChangeDetectorRef
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { ProjectService } from '../../core/services/project.service';
import { Project, ProjectData } from '../../models/project.model';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="container-fluid px-4">
      <div class="row mt-4">
        <div class="col-12">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <h1 class="mb-1">Mes Projets</h1>
              <p class="text-muted">{{ projects.length }} projet(s) au total</p>
            </div>
            <button class="btn btn-primary" (click)="toggleCreateForm()">
              <i class="bi" [class.bi-plus-circle]="!showCreateForm" [class.bi-x-circle]="showCreateForm"></i>
              {{ showCreateForm ? 'Annuler' : 'Nouveau projet' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Messages -->
      @if (successMessage) {
        <div class="alert alert-success alert-dismissible fade show mt-3">
          <i class="bi bi-check-circle-fill me-2"></i>
          {{ successMessage }}
          <button type="button" class="btn-close" (click)="successMessage = ''"></button>
        </div>
      }

      @if (errorMessage) {
        <div class="alert alert-danger alert-dismissible fade show mt-3">
          <i class="bi bi-exclamation-triangle-fill me-2"></i>
          {{ errorMessage }}
          <button type="button" class="btn-close" (click)="errorMessage = ''"></button>
        </div>
      }

      <!-- Formulaire de création -->
      @if (showCreateForm) {
        <div class="row mt-4">
          <div class="col-md-8 mx-auto">
            <div class="card shadow">
              <div class="card-header bg-primary text-white">
                <h5 class="mb-0"><i class="bi bi-plus-circle me-2"></i>Nouveau projet</h5>
              </div>
              <div class="card-body">
                <form #projectForm="ngForm" (ngSubmit)="onSubmit(projectForm)">
                  
                  <div class="mb-3">
                    <label class="form-label fw-semibold">Nom du projet <span class="text-danger">*</span></label>
                    <input 
                      type="text"
                      class="form-control"
                      name="name"
                      [(ngModel)]="newProject.name"
                      required
                      placeholder="Ex: Site web, Application mobile...">
                  </div>

                  <div class="mb-3">
                    <label class="form-label fw-semibold">Description</label>
                    <textarea 
                      class="form-control"
                      name="description"
                      rows="4"
                      [(ngModel)]="newProject.description"
                      placeholder="Description détaillée du projet...">
                    </textarea>
                  </div>

                  <div class="mb-4">
                    <label class="form-label fw-semibold">Couleur</label>
                    <div class="d-flex align-items-center gap-3">
                      <input 
                        type="color"
                        class="form-control form-control-color"
                        name="color"
                        [(ngModel)]="newProject.color"
                        style="width: 60px; height: 40px;">
                      <span class="badge px-3 py-2" [style.background-color]="newProject.color">
                        {{ newProject.color }}
                      </span>
                    </div>
                  </div>

                  <div class="d-flex gap-2 justify-content-end">
                    <button 
                      type="button"
                      class="btn btn-secondary"
                      (click)="toggleCreateForm()">
                      Annuler
                    </button>
                    <button 
                      type="submit"
                      class="btn btn-primary"
                      [disabled]="!projectForm.valid || isLoading">

                      @if (isLoading) {
                        <span class="spinner-border spinner-border-sm me-2"></span>
                      }
                      <i class="bi bi-check-circle me-2"></i>
                      {{ isLoading ? 'Création...' : 'Créer le projet' }}
                    </button>
                  </div>

                </form>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- Liste des projets -->
      <div class="row mt-4">
        @if (isLoading && projects.length === 0) {
          <div class="col-12 text-center py-5">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Chargement...</span>
            </div>
          </div>
        } @else {
          @for (project of projects; track project.id) {
            <div class="col-md-4 mb-3">
              <div class="card h-100 shadow-sm">
                <div class="card-header text-white" [style.background-color]="project.color">
                  <div class="d-flex justify-content-between align-items-center">
                    <h5 class="card-title mb-0">{{ project.name }}</h5>
                    <span class="badge bg-white text-dark">
                      <i class="bi bi-list-task me-1"></i>{{ project.tasks_count || 0 }}
                    </span>
                  </div>
                </div>
                <div class="card-body">
                  <p class="card-text">{{ project.description || 'Aucune description' }}</p>
                  
                  <!-- Barre de progression temporaire -->
                  @if (project.tasks_count && project.tasks_count > 0) {
                    <div class="mt-3">
                      <div class="d-flex justify-content-between small mb-1">
                        <span>Progression</span>
                        <span>0%</span>
                      </div>
                      <div class="progress" style="height: 4px;">
                        <div 
                          class="progress-bar" 
                          style="width: 0%"
                          [style.background-color]="project.color">
                        </div>
                      </div>
                    </div>
                  }
                </div>
                <div class="card-footer bg-transparent d-flex justify-content-between gap-2">
                  <a [routerLink]="['/projects', project.id]" class="btn btn-sm btn-outline-primary flex-grow-1">
                    <i class="bi bi-eye me-1"></i>Détails
                  </a>
                  <button class="btn btn-sm btn-outline-danger" (click)="deleteProject(project.id)">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          } @empty {
            <div class="col-12">
              <div class="alert alert-info text-center py-5">
                <i class="bi bi-folder-plus display-1 d-block mb-3"></i>
                <h4>Aucun projet pour le moment</h4>
                <p class="mb-4">Cliquez sur "Nouveau projet" pour commencer</p>
                <button class="btn btn-primary" (click)="showCreateForm = true">
                  <i class="bi bi-plus-circle me-2"></i>Créer mon premier projet
                </button>
              </div>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [`
    .card {
      transition: transform 0.2s, box-shadow 0.2s;
      border: none;
    }
    .card:hover {
      transform: translateY(-5px);
      box-shadow: 0 10px 20px rgba(0,0,0,0.1) !important;
    }
    .card-header {
      padding: 1rem;
      border-bottom: none;
    }
    .progress {
      border-radius: 10px;
    }
    .btn-outline-primary:hover, .btn-outline-danger:hover {
      transform: scale(1.05);
    }
  `]
})
export class ProjectsComponent implements OnInit {
  projects: Project[] = [];
  showCreateForm = false;
  isLoading = false;
  successMessage = '';
  errorMessage = '';

  newProject: ProjectData = {
    name: '',
    description: '',
    color: '#3498db'
  };

  constructor(
    private projectService: ProjectService,
    private cdr: ChangeDetectorRef  // ← AJOUTE CE SERVICE
  ) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  toggleCreateForm(): void {
    this.showCreateForm = !this.showCreateForm;
    if (!this.showCreateForm) {
      this.resetForm();
    }
  }

  loadProjects(): void {
    this.isLoading = true;
    this.projectService.getProjects().subscribe({
      next: (projects) => {
        this.projects = projects;
        this.isLoading = false;
        this.cdr.detectChanges(); // ← FORCE LA MISE À JOUR
      },
      error: (error) => {
        console.error('Erreur chargement', error);
        this.errorMessage = 'Impossible de charger les projets';
        this.isLoading = false;
        this.cdr.detectChanges(); // ← FORCE LA MISE À JOUR
      }
    });
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.projectService.createProject(this.newProject).subscribe({
      next: (newProject) => {
        this.isLoading = false;
        this.successMessage = 'Projet créé avec succès !';
        this.projects = [newProject, ...this.projects];
        this.showCreateForm = false;
        this.resetForm();
        this.cdr.detectChanges(); // ← FORCE LA MISE À JOUR
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Erreur lors de la création';
        this.cdr.detectChanges(); // ← FORCE LA MISE À JOUR
        setTimeout(() => this.errorMessage = '', 5000);
      }
    });
  }

  deleteProject(id: number): void {
    if (!confirm('Voulez-vous supprimer ce projet ?')) return;

    this.projectService.deleteProject(id).subscribe({
      next: () => {
        this.projects = this.projects.filter(p => p.id !== id);
        this.successMessage = 'Projet supprimé avec succès';
        this.cdr.detectChanges(); // ← FORCE LA MISE À JOUR
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Erreur lors de la suppression';
        this.cdr.detectChanges(); // ← FORCE LA MISE À JOUR
        setTimeout(() => this.errorMessage = '', 5000);
      }
    });
  }

  private resetForm(): void {
    this.newProject = { name: '', description: '', color: '#3498db' };
  }
}
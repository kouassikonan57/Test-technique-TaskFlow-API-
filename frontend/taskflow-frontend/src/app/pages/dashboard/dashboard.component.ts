import { ChangeDetectorRef } from '@angular/core';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { Project } from '../../models/project.model';
import { Task, TaskStatus } from '../../models/task.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="container-fluid px-4">
      <!-- En-tête avec bienvenue -->
      <div class="row mt-4">
        <div class="col-12">
          <h1 class="mb-2">Tableau de bord</h1>
          <p class="text-muted">Bienvenue sur votre espace de gestion</p>
        </div>
      </div>

      <!-- STATISTIQUES -->
      <div class="row mt-4">
        <div class="col-md-3 mb-3">
          <div class="card bg-primary text-white h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="card-title mb-2">Total Projets</h6>
                  <h2 class="display-6 mb-0">{{ stats.totalProjects }}</h2>
                </div>
                <i class="bi bi-folder fs-1"></i>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-3 mb-3">
          <div class="card bg-info text-white h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="card-title mb-2">Total Tâches</h6>
                  <h2 class="display-6 mb-0">{{ stats.totalTasks }}</h2>
                </div>
                <i class="bi bi-list-task fs-1"></i>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-3 mb-3">
          <div class="card bg-success text-white h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="card-title mb-2">Terminées</h6>
                  <h2 class="display-6 mb-0">{{ stats.completedTasks }}</h2>
                </div>
                <i class="bi bi-check-circle-fill fs-1"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Carte pour les tâches en retard -->
        <div class="col-md-3 mb-3">
          <div class="card bg-danger text-white h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="card-title mb-2">En retard</h6>
                  <h2 class="display-6 mb-0">{{ stats.overdueTasks }}</h2>
                </div>
                <i class="bi bi-exclamation-triangle-fill fs-1"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- FILTRES -->
      <div class="row mt-4">
        <div class="col-12">
          <div class="card shadow-sm">
            <div class="card-body">
              <div class="row">
                <div class="col-md-4">
                  <label class="form-label fw-semibold">Filtrer par projet</label>
                  <select
                    class="form-select"
                    [(ngModel)]="filters.projectId"
                    (ngModelChange)="applyFilters()"
                  >
                    <option [value]="0">Tous les projets</option>
                    @for (project of projects; track project.id) {
                      <option [value]="project.id">{{ project.name }}</option>
                    }
                  </select>
                </div>
                <div class="col-md-4">
                  <label class="form-label fw-semibold">Filtrer par statut</label>
                  <select
                    class="form-select"
                    [(ngModel)]="filters.status"
                    (ngModelChange)="applyFilters()"
                  >
                    <option value="all">Tous les statuts</option>
                    <option value="en cours">En cours</option>
                    <option value="terminé">Terminé</option>
                    <option value="overdue">En retard</option>
                  </select>
                </div>
                <div class="col-md-4 d-flex align-items-end">
                  <button class="btn btn-outline-secondary w-100" (click)="resetFilters()">
                    <i class="bi bi-eraser me-2"></i>Réinitialiser les filtres
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- LISTE DES TÂCHES -->
      <div class="row mt-4">
        <div class="col-12">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h3>Liste des tâches</h3>
            <span class="badge bg-secondary">{{ filteredTasks.length }} tâche(s)</span>
          </div>
        </div>
      </div>

      @if (isLoading) {
        <div class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Chargement...</span>
          </div>
        </div>
      } @else {
        <div class="row">
          @for (task of filteredTasks; track task.id) {
            <div class="col-md-6 col-lg-4 mb-3">
              <div
                class="card h-100 shadow-sm"
                [class.border-danger]="isOverdue(task) && task.status !== 'terminé'"
              >
                <!-- En-tête avec couleur du projet -->
                <div
                  class="card-header text-white"
                  [style.background-color]="getProjectColor(task.project_id)"
                >
                  <div class="d-flex justify-content-between align-items-center">
                    <h5 class="card-title mb-0 text-truncate">{{ task.title }}</h5>
                    @if (isOverdue(task) && task.status !== 'terminé') {
                      <span class="badge bg-danger">En retard</span>
                    }
                  </div>
                </div>

                <div class="card-body">
                  <!-- Description -->
                  <p class="card-text">{{ task.description || 'Aucune description' }}</p>

                  <!-- Métadonnées -->
                  <div class="mb-3">
                    <div class="d-flex align-items-center mb-2">
                      <i class="bi bi-folder me-2 text-muted"></i>
                      <span class="small">{{ getProjectName(task.project_id) }}</span>
                    </div>
                    <div class="d-flex align-items-center mb-2">
                      <i class="bi bi-tag me-2 text-muted"></i>
                      <span
                        class="badge"
                        [ngClass]="{
                          'bg-secondary': task.priority === 'basse',
                          'bg-primary': task.priority === 'moyenne',
                          'bg-danger': task.priority === 'haute',
                        }"
                      >
                        {{ task.priority }}
                      </span>
                    </div>
                    @if (task.due_date) {
                      <div class="d-flex align-items-center">
                        <i class="bi bi-calendar me-2 text-muted"></i>
                        <span
                          class="small"
                          [class.text-danger]="isOverdue(task) && task.status !== 'terminé'"
                        >
                          Échéance: {{ task.due_date | date: 'dd/MM/yyyy' }}
                          @if (isOverdue(task) && task.status !== 'terminé') {
                            <i class="bi bi-exclamation-circle-fill text-danger ms-1"></i>
                          }
                        </span>
                      </div>
                    }
                  </div>

                  <!-- SELECT POUR CHANGER LE STATUT -->
                  <div class="mt-3">
                    <label class="form-label fw-semibold small">Modifier le statut</label>
                    <select
                      class="form-select form-select-sm"
                      [ngModel]="task.status"
                      (ngModelChange)="updateTaskStatus(task, $event)"
                    >
                      <option value="à faire">À faire</option>
                      <option value="en cours">En cours</option>
                      <option value="terminé">Terminé</option>
                    </select>
                  </div>
                </div>

                <!-- Pied de carte - CORRIGÉ -->
                <div class="card-footer bg-transparent">
                  <div class="d-flex justify-content-between align-items-center">
                    <small class="text-muted">
                      <i class="bi bi-people me-1"></i>
                      {{ task.users_count || 0 }} membre(s)
                    </small>

                    <!-- Vérification avec debug -->
                    @if (task.project_id) {
                      <a
                        [routerLink]="['/projects', task.project_id]"
                        class="btn btn-sm btn-outline-primary"
                      >
                        Voir le projet <i class="bi bi-arrow-right ms-1"></i>
                      </a>
                    } @else {
                      <span
                        class="btn btn-sm btn-outline-secondary disabled"
                        title="Projet non trouvé"
                      >
                        Projet introuvable
                      </span>
                    }
                  </div>
                </div>
              </div>
            </div>
          } @empty {
            <div class="col-12">
              <div class="alert alert-info text-center py-5">
                <i class="bi bi-inbox display-1 d-block mb-3"></i>
                <h4>Aucune tâche trouvée</h4>
                <p class="mb-3">Aucune tâche ne correspond aux filtres sélectionnés</p>
                <button class="btn btn-primary" (click)="resetFilters()">
                  <i class="bi bi-eraser me-2"></i>Réinitialiser les filtres
                </button>
              </div>
            </div>
          }
        </div>
      }

      <!-- Footer développeur -->
      <div class="row mt-5">
        <div class="col-12 text-center py-3 border-top">
          <p class="text-muted small mb-0">
            Développé par
            <a
              href="https://www.facebook.com/share/1GaQPmLG4y/"
              target="_blank"
              class="text-decoration-none"
              >KFernand</a
            >
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .card {
        transition:
          transform 0.2s,
          box-shadow 0.2s;
        border: none;
      }
      .card:hover {
        transform: translateY(-5px);
        box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1) !important;
      }
      .card-header {
        border-bottom: none;
        padding: 1rem;
      }
      .progress {
        border-radius: 10px;
        background-color: #e9ecef;
      }
      .progress-bar {
        border-radius: 10px;
        transition: width 0.3s ease;
      }
      .border-danger {
        border: 2px solid #dc3545 !important;
      }
      .form-select-sm {
        cursor: pointer;
      }
    `,
  ],
})
export class DashboardComponent implements OnInit, OnDestroy {
  projects: Project[] = [];
  allTasks: Task[] = [];
  filteredTasks: Task[] = [];
  isLoading = true;

  stats = {
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0,
  };

  filters = {
    projectId: 0,
    status: 'all',
  };

  projectColors: { [key: number]: string } = {};

  private subscriptions: Subscription[] = [];
  private isLoadingTasks = false;
  private projectsMap: Map<number, Project> = new Map();

  constructor(
    public authService: AuthService,
    private projectService: ProjectService,
    private taskService: TaskService,
    private cd: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadProjects();

    this.subscriptions.push(
      this.projectService.refresh$.subscribe(() => {
        console.log('Refresh projet détecté');
        if (!this.isLoadingTasks) {
          this.loadProjects();
        }
      }),
    );

    this.subscriptions.push(
      this.taskService.refresh$.subscribe(() => {
        console.log('Refresh tâche détecté');
        if (!this.isLoadingTasks) {
          this.loadProjects();
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }

  loadProjects(): void {
    if (this.isLoadingTasks) return;

    this.isLoadingTasks = true;
    this.isLoading = true;

    this.projectService.getProjects().subscribe({
      next: (projects) => {
        console.log('Projets chargés:', projects);
        this.projects = projects;
        this.stats.totalProjects = projects.length;

        this.projectsMap.clear();
        projects.forEach((project) => {
          this.projectsMap.set(project.id, project);
          this.projectColors[project.id] = project.color || '#667eea';
        });

        this.loadAllTasks();
      },
      error: (error) => {
        console.error('Erreur chargement projets', error);
        this.isLoadingTasks = false;
        this.isLoading = false;
      },
    });
  }

  loadAllTasks(): void {
    const projectIds = Array.from(this.projectsMap.keys()).filter((id) => !isNaN(id));

    if (projectIds.length === 0) {
      console.log('Aucun projet trouvé');
      this.allTasks = [];
      this.calculateStats();
      this.applyFilters();
      this.isLoadingTasks = false;
      this.isLoading = false;
      return;
    }

    console.log('Chargement des tâches pour les projets:', projectIds);

    this.taskService.getAllTasksForDashboard(projectIds).subscribe({
      next: (projectTasks) => {
        this.allTasks = [];
        Object.entries(projectTasks).forEach(([projectId, tasks]) => {
          console.log(`Projet ${projectId} a ${tasks.length} tâches`);
          this.allTasks.push(...tasks);
        });

        console.log(
          'Tâches avec project_id:',
          this.allTasks.map((t) => ({
            title: t.title,
            project_id: t.project_id,
          })),
        );

        this.calculateStats();
        this.applyFilters();

        this.isLoadingTasks = false;
        this.isLoading = false;
        this.cd.detectChanges();
      },
      error: (error) => {
        console.error('Erreur chargement tâches', error);
        this.isLoadingTasks = false;
        this.isLoading = false;
        this.cd.detectChanges();
      },
    });
  }

  // Méthode de débogage
  debugProjectIds(): void {
    console.log('=== DÉBOGAGE ===');
    console.log('Projets dans projectsMap:', Array.from(this.projectsMap.keys()));

    this.allTasks.forEach((task) => {
      console.log(`Tâche "${task.title}" -> project_id: ${task.project_id}`);
    });
  }

  calculateStats(): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    this.stats.totalTasks = this.allTasks.length;
    this.stats.completedTasks = this.allTasks.filter((t) => t.status === 'terminé').length;
    this.stats.pendingTasks = this.allTasks.filter((t) => t.status !== 'terminé').length;

    this.stats.overdueTasks = this.allTasks.filter((task) => {
      if (task.status === 'terminé') return false;
      if (!task.due_date) return false;

      const dueDate = new Date(task.due_date);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate < today;
    }).length;
  }

  applyFilters(): void {
    this.filteredTasks = this.allTasks.filter((task) => {
      if (this.filters.projectId !== 0 && task.project_id !== this.filters.projectId) {
        return false;
      }

      if (this.filters.status === 'en cours' && task.status !== 'en cours') {
        return false;
      }
      if (this.filters.status === 'terminé' && task.status !== 'terminé') {
        return false;
      }
      if (this.filters.status === 'overdue' && !this.isOverdue(task)) {
        return false;
      }

      return true;
    });

    this.filteredTasks.sort((a, b) => {
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    });
  }

  resetFilters(): void {
    this.filters = {
      projectId: 0,
      status: 'all',
    };
    this.applyFilters();
  }

  isOverdue(task: Task): boolean {
    if (task.status === 'terminé') return false;
    if (!task.due_date) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(task.due_date);
    dueDate.setHours(0, 0, 0, 0);

    return dueDate < today;
  }

  getProjectById(projectId: number): Project | undefined {
    return this.projectsMap.get(projectId);
  }

  getProjectName(projectId: number): string {
    const project = this.getProjectById(projectId);
    return project ? project.name : 'Projet inconnu';
  }

  getProjectColor(projectId: number): string {
    if (!projectId || isNaN(projectId)) return '#667eea';
    return this.projectColors[projectId] || '#667eea';
  }

  calculateSubtaskProgress(task: Task): number {
    if (!task.subtasks || task.subtasks.length === 0) return 0;
    const completed = task.subtasks.filter((st: any) => st.completed).length;
    return Math.round((completed / task.subtasks.length) * 100);
  }

  updateTaskStatus(task: Task, newStatus: TaskStatus): void {
    const oldStatus = task.status;
    task.status = newStatus;

    this.taskService.updateTask(task.project_id, task.id, { status: newStatus }).subscribe({
      next: () => {
        console.log('Statut mis à jour avec succès');
        this.calculateStats();
        this.applyFilters();
        this.cd.detectChanges();
      },
      error: (error) => {
        console.error('Erreur mise à jour statut', error);
        task.status = oldStatus;
        alert('Erreur lors de la mise à jour du statut');
        this.cd.detectChanges();
      },
    });
  }

  getTotalTasksCount(projectId: number): number {
    return this.allTasks.filter((t) => t.project_id === projectId).length;
  }

  getCompletedTasksCount(projectId: number): number {
    return this.allTasks.filter((t) => t.project_id === projectId && t.status === 'terminé').length;
  }

  getPendingTasksCount(projectId: number): number {
    return this.allTasks.filter((t) => t.project_id === projectId && t.status !== 'terminé').length;
  }

  getTaskProgress(projectId: number): number {
    const total = this.getTotalTasksCount(projectId);
    if (total === 0) return 0;
    const completed = this.getCompletedTasksCount(projectId);
    return Math.round((completed / total) * 100);
  }
}

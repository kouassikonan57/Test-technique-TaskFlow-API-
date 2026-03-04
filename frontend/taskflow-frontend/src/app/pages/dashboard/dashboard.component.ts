import { ChangeDetectorRef } from '@angular/core';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { Project } from '../../models/project.model';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container-fluid px-4">
      <!-- En-tête avec bienvenue -->
      <div class="row mt-4">
        <div class="col-12">
          <h1 class="mb-2">Tableau de bord</h1>
          <p class="text-muted">Bienvenue sur votre espace de gestion</p>
        </div>
      </div>

      <!-- Statistiques -->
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

        <div class="col-md-3 mb-3">
          <div class="card bg-warning text-white h-100">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="card-title mb-2">En cours</h6>
                  <h2 class="display-6 mb-0">{{ stats.pendingTasks }}</h2>
                </div>
                <i class="bi bi-hourglass-split fs-1"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Projets récents -->
      <div class="row mt-4">
        <div class="col-12">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h3>Projets récents</h3>
            <a routerLink="/projects" class="btn btn-outline-primary btn-sm">
              Voir tous <i class="bi bi-arrow-right ms-1"></i>
            </a>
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
          @for (project of recentProjects; track project.id) {
            <div class="col-md-4 mb-3">
              <div class="card h-100 shadow-sm">
                <div class="card-header text-white" [style.background-color]="project.color">
                  <h5 class="card-title mb-0">{{ project.name }}</h5>
                </div>
                <div class="card-body">
                  <p class="card-text">{{ project.description || 'Aucune description' }}</p>
                  
                  <!-- Barre de progression des tâches -->
                  @if (projectTasks[project.id] && projectTasks[project.id].length > 0) {
                    <div class="mb-3">
                      <div class="d-flex justify-content-between small mb-1">
                        <span>Progression</span>
                        <span>{{ getTaskProgress(project.id) }}%</span>
                      </div>
                      <div class="progress" style="height: 6px;">
                        <div 
                          class="progress-bar" 
                          [style.width.%]="getTaskProgress(project.id)"
                          [style.background-color]="project.color">
                        </div>
                      </div>
                    </div>
                    
                    <div class="d-flex justify-content-between text-muted small">
                      <span><i class="bi bi-check-circle-fill text-success me-1"></i>{{ getCompletedTasksCount(project.id) }}</span>
                      <span><i class="bi bi-hourglass-split text-warning me-1"></i>{{ getPendingTasksCount(project.id) }}</span>
                      <span><i class="bi bi-list-task text-info me-1"></i>{{ getTotalTasksCount(project.id) }}</span>
                    </div>
                  } @else {
                    <p class="text-muted small mb-0">Aucune tâche</p>
                  }
                </div>
                <div class="card-footer bg-transparent">
                  <a [routerLink]="['/projects', project.id]" class="btn btn-sm btn-outline-primary w-100">
                    Voir les détails
                  </a>
                </div>
              </div>
            </div>
          } @empty {
            <div class="col-12">
              <div class="alert alert-info text-center py-4">
                <i class="bi bi-folder-plus display-4 d-block mb-3"></i>
                <h5>Aucun projet pour le moment</h5>
                <p class="mb-3">Créez votre premier projet pour commencer</p>
                <a routerLink="/projects" class="btn btn-primary">
                  <i class="bi bi-plus-circle me-2"></i>Nouveau projet
                </a>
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
            <a href="https://www.facebook.com/share/1GaQPmLG4y/" class="text-decoration-none">KFernand</a>
          </p>
        </div>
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
  `]
})
export class DashboardComponent implements OnInit {
  projects: Project[] = [];
  recentProjects: Project[] = [];
  projectTasks: { [key: number]: Task[] } = {};
  isLoading = true;
  
  stats = {
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0
  };

  constructor(
    public authService: AuthService,
    private projectService: ProjectService,
    private taskService: TaskService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProjects();

    // 🔥 écoute les changements projets
    this.projectService.refresh$.subscribe(() => {
      console.log('Refresh projet détecté');
      this.loadProjects();
    });

    // 🔥 écoute les changements tâches
    this.taskService.refresh$.subscribe(() => {
      console.log('Refresh tâche détecté');
      this.loadProjects();
    });
  }

  loadProjects(): void {
    this.isLoading = true;

    // 🔥 Reset propre avant chargement
    this.stats = {
      totalProjects: 0,
      totalTasks: 0,
      completedTasks: 0,
      pendingTasks: 0
    };

    this.projectService.getProjects().subscribe({
      next: (projects) => {
        console.log('Projets chargés:', projects);

        this.projects = projects;
        this.stats.totalProjects = projects.length;
        this.recentProjects = [...projects]
          .sort((a, b) => b.id - a.id)
          .slice(0, 3);

        if (projects.length > 0) {
          this.loadAllTasks(projects);
        } else {
          this.isLoading = false;
        }
      },
      error: (error) => {
        console.error('Erreur chargement projets', error);
        this.isLoading = false;
      }
    });
  }

  loadAllTasks(projects: Project[]): void {
    const projectIds = projects.map(p => p.id);

    this.taskService.getAllTasksForDashboard(projectIds).subscribe({
      next: (projectTasks) => {
        console.log('Toutes les tâches récupérées:', projectTasks);

        this.projectTasks = projectTasks;

        this.stats = {
          totalProjects: this.projects.length,
          totalTasks: 0,
          completedTasks: 0,
          pendingTasks: 0
        };

        Object.values(projectTasks).forEach(tasks => {
          this.stats.totalTasks += tasks.length;

          tasks.forEach(task => {
            console.log('STATUS:', task.status);

            if (task.status === 'terminé') {
              this.stats.completedTasks++;
            } else {
              this.stats.pendingTasks++;
            }
          });
        });

        console.log('Stats finales:', this.stats);

        this.isLoading = false;

        // 🔥 FORCER REFRESH UI
        this.cd.detectChanges();
      },
      error: (error) => {
        console.error(error);
        this.isLoading = false;
        this.cd.detectChanges();
      }
    });
  }

  getTotalTasksCount(projectId: number): number {
    return this.projectTasks[projectId]?.length || 0;
  }

  getCompletedTasksCount(projectId: number): number {
    return this.projectTasks[projectId]?.filter(t => t.status === 'terminé').length || 0;
  }

  getPendingTasksCount(projectId: number): number {
    return this.projectTasks[projectId]?.filter(t => t.status !== 'terminé').length || 0;
  }

  getTaskProgress(projectId: number): number {
    const total = this.getTotalTasksCount(projectId);
    if (total === 0) return 0;
    const completed = this.getCompletedTasksCount(projectId);
    return Math.round((completed / total) * 100);
  }
}
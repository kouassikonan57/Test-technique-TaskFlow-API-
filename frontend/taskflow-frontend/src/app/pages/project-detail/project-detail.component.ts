import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { UserService } from '../../core/services/user.service';
import { Project } from '../../models/project.model';
import { Task, TaskData, TaskPriority } from '../../models/task.model';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="container-fluid px-4 mt-4">

      <!-- Messages -->
      @if (successMessage) {
        <div class="alert alert-success alert-dismissible fade show">
          <i class="bi bi-check-circle-fill me-2"></i>
          {{ successMessage }}
          <button type="button" class="btn-close" (click)="successMessage = ''"></button>
        </div>
      }

      @if (errorMessage) {
        <div class="alert alert-danger alert-dismissible fade show">
          <i class="bi bi-exclamation-triangle-fill me-2"></i>
          {{ errorMessage }}
          <button type="button" class="btn-close" (click)="errorMessage = ''"></button>
        </div>
      }

      <!-- En-tête -->
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 [style.color]="project?.color" class="display-6">{{ project?.name }}</h1>
          <p class="lead">{{ project?.description || 'Aucune description' }}</p>
          <div class="d-flex gap-3 text-muted">
            <small><i class="bi bi-list-task me-1"></i>Total: {{ tasks.length }}</small>
            <small><i class="bi bi-check-circle-fill text-success me-1"></i>Terminées: {{ getCompletedTasksCount() }}</small>
            <small><i class="bi bi-hourglass-split text-warning me-1"></i>En cours: {{ getPendingTasksCount() }}</small>
          </div>
        </div>
        <div>
          <a routerLink="/projects" class="btn btn-outline-secondary me-2">
            <i class="bi bi-arrow-left me-2"></i>Retour
          </a>
        </div>
      </div>

      <!-- Barre de progression -->
      @if (tasks.length > 0) {
        <div class="row mb-4">
          <div class="col-md-6">
            <div class="card bg-light">
              <div class="card-body">
                <div class="d-flex justify-content-between mb-2">
                  <span>Progression du projet</span>
                  <span class="fw-bold">{{ getProjectProgress() }}%</span>
                </div>
                <div class="progress" style="height: 10px;">
                  <div 
                    class="progress-bar" 
                    [style.width.%]="getProjectProgress()"
                    [style.background-color]="project?.color"
                    role="progressbar">
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- Formulaire nouvelle tâche -->
      <div class="card shadow-sm mb-4">
        <div class="card-header bg-primary text-white">
          <h5 class="mb-0"><i class="bi bi-plus-circle me-2"></i>Nouvelle tâche</h5>
        </div>
        <div class="card-body">
          <form #taskForm="ngForm" (ngSubmit)="onSubmit(taskForm)">
            <div class="row">
              <div class="col-md-4 mb-3">
                <label class="form-label fw-semibold">Titre <span class="text-danger">*</span></label>
                <input
                  type="text"
                  class="form-control"
                  name="title"
                  [(ngModel)]="newTask.title"
                  placeholder="Ex: Développer la page d'accueil"
                  required>
              </div>

              <div class="col-md-3 mb-3">
                <label class="form-label fw-semibold">Priorité</label>
                <select
                  class="form-select"
                  name="priority"
                  [(ngModel)]="newTask.priority">
                  <option value="basse">🐢 Basse</option>
                  <option value="moyenne">⚡ Moyenne</option>
                  <option value="haute">🔥 Haute</option>
                </select>
              </div>

              <div class="col-md-3 mb-3">
                <label class="form-label fw-semibold">Assigner à</label>
                <select
                  class="form-select"
                  name="users"
                  [(ngModel)]="newTask.selectedUserId">
                  <option [ngValue]="null">👤 Non assigné</option>
                  @for (user of users; track user.id) {
                    <option [ngValue]="user.id">
                      👤 {{ user.name }}
                    </option>
                  }
                </select>
              </div>

              <div class="col-md-2 mb-3 d-flex align-items-end">
                <button
                  type="submit"
                  class="btn btn-primary w-100"
                  [disabled]="!taskForm.valid || isLoading">

                  @if (isLoading) {
                    <span class="spinner-border spinner-border-sm me-2"></span>
                  }
                  <i class="bi bi-plus-circle me-2"></i>
                  {{ isLoading ? 'Création...' : 'Ajouter' }}
                </button>
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label fw-semibold">Description</label>
              <textarea
                class="form-control"
                name="description"
                rows="2"
                [(ngModel)]="newTask.description"
                placeholder="Description détaillée de la tâche...">
              </textarea>
            </div>
          </form>
        </div>
      </div>

      <!-- Filtres -->
      <div class="row mb-4">
        <div class="col-md-3">
          <select class="form-select" [(ngModel)]="statusFilter" (change)="applyFilters()">
            <option value="">📋 Tous les statuts</option>
            <option value="à faire">⏳ À faire</option>
            <option value="en cours">🔄 En cours</option>
            <option value="terminé">✅ Terminé</option>
          </select>
        </div>
        <div class="col-md-3">
          <select class="form-select" [(ngModel)]="priorityFilter" (change)="applyFilters()">
            <option value="">🎯 Toutes priorités</option>
            <option value="basse">🐢 Basse</option>
            <option value="moyenne">⚡ Moyenne</option>
            <option value="haute">🔥 Haute</option>
          </select>
        </div>
        <div class="col-md-6 text-end">
          <span class="text-muted">{{ filteredTasks.length }} tâche(s) affichée(s)</span>
        </div>
      </div>

      <!-- Liste des tâches -->
      @if (isLoading && tasks.length === 0) {
        <div class="text-center py-5">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Chargement...</span>
          </div>
        </div>
      } @else {
        <div class="row">
          @for (task of filteredTasks; track task.id) {
            <div class="col-md-6 mb-3">
              <div class="card h-100 shadow-sm" [class.border-success]="task.status === 'terminé'">
                <div class="card-body">
                  <div class="d-flex justify-content-between align-items-start mb-2">
                    <h5 [class.text-decoration-line-through]="task.status === 'terminé'">
                      {{ task.title }}
                    </h5>
                    <span class="badge" [ngClass]="{
                      'bg-danger': task.priority === 'haute',
                      'bg-warning text-dark': task.priority === 'moyenne',
                      'bg-info text-dark': task.priority === 'basse'
                    }">
                      {{ task.priority === 'haute' ? '🔥' : task.priority === 'moyenne' ? '⚡' : '🐢' }}
                      {{ task.priority }}
                    </span>
                  </div>

                  <p class="text-muted small">{{ task.description || 'Aucune description' }}</p>

                  <!-- Assignation -->
                  @if (task.users && task.users.length > 0) {
                    <div class="mb-2">
                      @for (user of task.users; track user.id) {
                        <span class="badge bg-secondary me-1">
                          <i class="bi bi-person-circle me-1"></i>{{ user.name }}
                        </span>
                      }
                    </div>
                  }

                  <!-- Actions -->
                  <div class="d-flex justify-content-between align-items-center mt-3">
                    <div class="d-flex gap-2">
                      <select
                        class="form-select form-select-sm"
                        style="width: auto;"
                        [(ngModel)]="task.status"
                        (change)="updateTaskStatus(task)">
                        <option value="à faire">⏳ À faire</option>
                        <option value="en cours">🔄 En cours</option>
                        <option value="terminé">✅ Terminé</option>
                      </select>

                      <button class="btn btn-sm btn-outline-danger" (click)="deleteTask(task.id)">
                        <i class="bi bi-trash"></i>
                      </button>
                    </div>

                    <small class="text-muted">
                      <i class="bi bi-clock me-1"></i>{{ task.created_at | date:'short' }}
                    </small>
                  </div>
                </div>
              </div>
            </div>
          } @empty {
            <div class="col-12">
              <div class="alert alert-info text-center py-4">
                <i class="bi bi-inbox display-4 d-block mb-3"></i>
                <h5>Aucune tâche trouvée</h5>
                <p>Créez votre première tâche en utilisant le formulaire ci-dessus</p>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .card {
      transition: transform 0.2s, box-shadow 0.2s;
      border: none;
    }
    .card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 16px rgba(0,0,0,0.1) !important;
    }
    .progress {
      border-radius: 10px;
      background-color: #e9ecef;
    }
    .progress-bar {
      border-radius: 10px;
      transition: width 0.3s ease;
    }
    .form-select-sm, .btn-sm {
      font-size: 0.875rem;
    }
  `]
})
export class ProjectDetailComponent implements OnInit {
  projectId!: number;
  project?: Project;
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  users: User[] = [];

  isLoading = false;
  successMessage = '';
  errorMessage = '';

  statusFilter = '';
  priorityFilter = '';

  newTask = {
    title: '',
    description: '',
    priority: 'moyenne' as TaskPriority,
    selectedUserId: null as number | null
  };

  constructor(
    private route: ActivatedRoute,
    private projectService: ProjectService,
    private taskService: TaskService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.projectId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadProject();
    this.loadTasks();
    this.loadUsers();
  }

  loadProject(): void {
    this.projectService.getProject(this.projectId).subscribe({
      next: (project) => {
        this.project = project;
      },
      error: (error) => {
        console.error('Erreur chargement projet', error);
        this.errorMessage = 'Impossible de charger le projet';
      }
    });
  }

  loadTasks(): void {
    this.isLoading = true;
    this.taskService.getTasks(this.projectId).subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.filteredTasks = tasks;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur chargement tâches', error);
        this.errorMessage = 'Impossible de charger les tâches';
        this.isLoading = false;
      }
    });
  }

  loadUsers(): void {
    this.userService.getUsers().subscribe({
      next: (response: any) => {
        // CORRECTION ICI : On extrait response.data si c'est un objet avec data
        this.users = response.data || response;
      },
      error: (error) => {
        console.error('Erreur chargement utilisateurs', error);
      }
    });
  }

  applyFilters(): void {
    this.filteredTasks = this.tasks.filter(task => {
      const statusMatch = !this.statusFilter || task.status === this.statusFilter;
      const priorityMatch = !this.priorityFilter || task.priority === this.priorityFilter;
      return statusMatch && priorityMatch;
    });
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';

    const taskData: TaskData = {
      title: this.newTask.title,
      description: this.newTask.description || '',
      priority: this.newTask.priority,
      project_id: this.projectId,
      users: this.newTask.selectedUserId ? [this.newTask.selectedUserId] : []
    };

    this.taskService.createTask(this.projectId, taskData).subscribe({
      next: (newTask) => {
        this.isLoading = false;
        this.successMessage = 'Tâche créée avec succès !';
        
        this.tasks = [newTask, ...this.tasks];
        this.applyFilters();

        form.resetForm({
          title: '',
          description: '',
          priority: 'moyenne',
          selectedUserId: null
        });

        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error.error?.message || 'Erreur lors de la création';
        setTimeout(() => this.errorMessage = '', 5000);
      }
    });
  }

  updateTaskStatus(task: Task): void {
    this.taskService.updateTask(this.projectId, task.id, { status: task.status }).subscribe({
      next: () => {
        this.successMessage = 'Statut mis à jour';
        setTimeout(() => this.successMessage = '', 2000);
      },
      error: (error) => {
        console.error('Erreur mise à jour', error);
        this.errorMessage = 'Erreur lors de la mise à jour';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  deleteTask(taskId: number): void {
    if (!confirm('Voulez-vous vraiment supprimer cette tâche ?')) return;

    this.taskService.deleteTask(this.projectId, taskId).subscribe({
      next: () => {
        this.tasks = this.tasks.filter(t => t.id !== taskId);
        this.applyFilters();
        this.successMessage = 'Tâche supprimée';
        setTimeout(() => this.successMessage = '', 3000);
      },
      error: (error) => {
        console.error('Erreur suppression', error);
        this.errorMessage = 'Erreur lors de la suppression';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  getCompletedTasksCount(): number {
    return this.tasks.filter(t => t.status === 'terminé').length;
  }

  getPendingTasksCount(): number {
    return this.tasks.filter(t => t.status !== 'terminé').length;
  }

  getProjectProgress(): number {
    if (this.tasks.length === 0) return 0;
    const completed = this.getCompletedTasksCount();
    return Math.round((completed / this.tasks.length) * 100);
  }
}
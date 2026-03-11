import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, forkJoin, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Task, TaskData } from '../../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private apiUrl = environment.apiUrl;
  private refreshSubject = new BehaviorSubject<void>(undefined);
  refresh$ = this.refreshSubject.asObservable();

  constructor(private http: HttpClient) {}

  getTasks(projectId: number, status?: string, priority?: string): Observable<Task[]> {
    let url = `${this.apiUrl}/projects/${projectId}/tasks`;
    const params: string[] = [];
    if (status) params.push(`status=${status}`);
    if (priority) params.push(`priority=${priority}`);
    if (params.length) url += '?' + params.join('&');

    return this.http.get<{ data: Task[] }>(url).pipe(
      map(response => response?.data || [])
    );
  }

  getTask(projectId: number, taskId: number): Observable<Task> {
    return this.http.get<{ data: Task }>(`${this.apiUrl}/projects/${projectId}/tasks/${taskId}`).pipe(
      map(response => response?.data)
    );
  }

  createTask(projectId: number, data: TaskData): Observable<Task> {
    return this.http.post<{ data: Task }>(
      `${this.apiUrl}/projects/${projectId}/tasks`, 
      data
    ).pipe(
      map(response => response?.data),
      tap(() => this.triggerRefresh())
    );
  }

  updateTask(projectId: number, taskId: number, data: Partial<TaskData>): Observable<Task> {
    return this.http.put<{ data: Task }>(
      `${this.apiUrl}/projects/${projectId}/tasks/${taskId}`, 
      data
    ).pipe(
      map(response => response?.data),
      tap(() => this.triggerRefresh())
    );
  }

  deleteTask(projectId: number, taskId: number): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}/projects/${projectId}/tasks/${taskId}`
    ).pipe(
      tap(() => this.triggerRefresh())
    );
  }

  triggerRefresh() {
    this.refreshSubject.next();
  }

  // CORRIGÉ: Force l'ajout du project_id
  getAllTasksForDashboard(projects: number[]): Observable<{ [projectId: number]: Task[] }> {
    if (projects.length === 0) return new Observable(obs => { obs.next({}); obs.complete(); });

    const requests = projects.map(id =>
      this.getTasks(id).pipe(
        map(tasks => {
          // FORCER l'ajout du project_id à chaque tâche
          const tasksWithProjectId = tasks.map(task => ({
            ...task,
            project_id: id
          }));
          return { projectId: id, tasks: tasksWithProjectId };
        })
      )
    );

    return forkJoin(requests).pipe(
      map(results => {
        const projectTasks: { [projectId: number]: Task[] } = {};
        results.forEach(r => projectTasks[r.projectId] = r.tasks);
        return projectTasks;
      })
    );
  }
}
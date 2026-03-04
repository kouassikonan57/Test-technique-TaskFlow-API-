import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Project, ProjectData } from '../../models/project.model';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getProjects(): Observable<Project[]> {
    return this.http.get<{ data: Project[] }>(`${this.apiUrl}/projects`).pipe(
      map(response => response?.data || [])
    );
  }

  getProject(id: number): Observable<Project> {
    return this.http.get<{ data: Project }>(`${this.apiUrl}/projects/${id}`).pipe(
      map(response => response?.data)
    );
  }

  createProject(data: ProjectData): Observable<Project> {
    return this.http.post<{ data: Project }>(`${this.apiUrl}/projects`, data).pipe(
      map(response => response?.data),
      tap(() => this.triggerRefresh())
    );
  }

  updateProject(id: number, data: Partial<ProjectData>): Observable<Project> {
    return this.http.put<{ data: Project }>(`${this.apiUrl}/projects/${id}`, data).pipe(
      map(response => response?.data)
    );
  }

  deleteProject(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/projects/${id}`).pipe(
      tap(() => this.triggerRefresh())
    );
  }

  private refreshProjects$ = new BehaviorSubject<void>(undefined);
  refresh$ = this.refreshProjects$.asObservable();

  triggerRefresh() {
    this.refreshProjects$.next();
  }
}
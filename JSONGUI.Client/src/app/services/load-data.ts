// src/app/services/load-data.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Project } from '../models/project';

@Injectable({
  providedIn: 'root'
})
export class LoadDataService {
  private readonly projectsSubject = new BehaviorSubject<Project[]>([]);
  readonly projects$ = this.projectsSubject.asObservable();
  private apiUrl = 'http://localhost:5152/api/JSONHandler';

  constructor(private http: HttpClient) {}

  loadData(): Observable<Project[]> {
    return this.http.get<Project[]>(this.apiUrl).pipe(
      tap((projects) => this.projectsSubject.next(projects))
    );
  }

  searchData(query: string): Observable<Project[]> {
    const params = new HttpParams().set('query', query);
    return this.http.get<Project[]>('http://localhost:5152/api/ProjectSearch', { params });
  }

  createData(project: Omit<Project, 'id'>): Observable<Project> {
    return this.http.post<Project>(this.apiUrl, { ...project, id: 0 }).pipe(
      tap((created) => this.projectsSubject.next([...this.projectsSubject.value, created]))
    );
  }

  updateData(id: number, project: Project): Observable<Project> {
    return this.http.put<Project>(`${this.apiUrl}/${id}`, project).pipe(
      tap((updated) => this.projectsSubject.next(
        this.projectsSubject.value.map((item) => item.id === id ? updated : item)
      ))
    );
  }

  deleteData(id: number): Observable<Project> {
    return this.http.delete<Project>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.projectsSubject.next(
        this.projectsSubject.value.filter((item) => item.id !== id)
      ))
    );
  }
}

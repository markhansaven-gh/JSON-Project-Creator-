import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { LoadDataService } from '../services/load-data';
import { Project } from '../models/project';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  finalize,
  of,
  Subject,
  Subscription,
  switchMap,
  timeout,
} from 'rxjs';

@Component({
  selector: 'app-crudoperations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './crudoperations.html',
  styleUrl: './crudoperations.css',
})
export class Crudoperations implements OnInit, OnDestroy {
  projects: Project[] = [];
  selectedProject: Project | null = null;
  searchTerm = '';
  searchResults: Project[] | null = null;
  isSearching = false;
  categoryFilter = 'All';
  isLoading = false;
  isSaving = false;
  errorMessage = '';
  successMessage = '';
  copied = false;
  isCreating = false;

  readonly categories = [
    { value: 'DesignAndProgramming', label: 'Design & Programming' },
    { value: 'ArtAndAnimation', label: 'Art & Animation' },
    { value: 'Music', label: 'Music' },
  ];

  readonly projectTypesByCategory: Record<string, { value: string; label: string }[]> = {
    DesignAndProgramming: [
      { value: 'FullStackApplication', label: 'Full Stack' },
      { value: 'BackEnd', label: 'Back End' },
      { value: 'FrontEnd', label: 'Front End' },
      { value: 'DatabaseAdministration', label: 'Database Administration' },
    ],
    ArtAndAnimation: [
      { value: 'AnimationProject', label: 'Animation Project' },
      { value: 'CharacterArt', label: 'Character Art' },
      { value: 'WorldDesign', label: 'World Design' },
    ],
    Music: [
      { value: 'MusicComposition', label: 'Music Composition' },
      { value: 'Orchestration', label: 'Orchestration' },
      { value: 'MusicProduction', label: 'Music Production' },
    ],
  };

  private readonly subscriptions = new Subscription();
  private readonly searchTerms = new Subject<string>();

  constructor(
    private loadDataService: LoadDataService,
    private changeDetector: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.subscriptions.add(this.loadDataService.projects$.subscribe((projects) => {
      this.projects = projects;
      if (this.selectedProject && !this.isCreating) {
        const fresh = projects.find((project) => project.id === this.selectedProject?.id);
        if (fresh) this.selectedProject = { ...fresh };
      }
    }));
    this.subscriptions.add(this.searchTerms.pipe(
      debounceTime(250),
      distinctUntilChanged(),
      switchMap((query) => {
        const cleanQuery = query.trim();
        if (!cleanQuery) {
          this.searchResults = null;
          this.isSearching = false;
          return of(null);
        }

        this.isSearching = true;
        return this.loadDataService.searchData(cleanQuery).pipe(
          timeout(10000),
          catchError(() => {
            this.errorMessage = 'Search could not reach the API. Showing local matches instead.';
            return of(null);
          }),
          finalize(() => {
            this.isSearching = false;
            this.changeDetector.markForCheck();
          }),
        );
      }),
    ).subscribe((results) => {
      this.searchResults = results;
      this.changeDetector.markForCheck();
    }));
    this.refresh();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  get filteredProjects(): Project[] {
    const term = this.searchTerm.trim().toLowerCase();
    const source = this.searchResults ?? this.projects;
    return source.filter((project) => {
      const matchesCategory = this.categoryFilter === 'All' || project.projectCategory === this.categoryFilter;
      const matchesTerm = this.searchResults !== null || !term || [
        project.name,
        project.shortSynopsis,
        project.description,
        project.projectType,
      ]
        .some((value) => value.toLowerCase().includes(term));
      return matchesCategory && matchesTerm;
    });
  }

  get jsonPreview(): string {
    return JSON.stringify(this.selectedProject ?? this.projects, null, 2);
  }

  get canDelete(): boolean {
    return !!this.selectedProject && this.selectedProject.id > 0 && !this.isCreating;
  }

  get availableProjectTypes(): { value: string; label: string }[] {
    if (!this.selectedProject) return [];
    return this.projectTypesByCategory[this.selectedProject.projectCategory] ?? [];
  }

  onCategoryChange(): void {
    if (!this.selectedProject) return;
    const allowedTypes = this.availableProjectTypes;
    if (!allowedTypes.some((type) => type.value === this.selectedProject?.projectType)) {
      this.selectedProject.projectType = allowedTypes[0]?.value ?? '';
    }
  }

  refresh(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.subscriptions.add(this.loadDataService.loadData().pipe(
      timeout(10000),
      finalize(() => {
        this.isLoading = false;
        this.changeDetector.markForCheck();
      }),
    ).subscribe({
      next: (projects) => {
        if (!this.selectedProject && projects.length) this.selectProject(projects[0]);
        if (this.searchTerm.trim()) this.searchTerms.next(this.searchTerm);
      },
      error: (error) => {
        this.errorMessage = error?.name === 'TimeoutError'
          ? 'Reload took too long. The API may need to be restarted.'
          : 'Could not reach the API. Make sure the server is running on port 5152.';
      },
    }));
  }

  onSearchChange(query: string): void {
    this.searchTerm = query;
    this.searchResults = null;
    this.errorMessage = '';
    this.searchTerms.next(query);
  }

  clearSearch(): void {
    this.onSearchChange('');
  }

  selectProject(project: Project): void {
    this.selectedProject = { ...project };
    this.isCreating = false;
    this.clearMessages();
  }

  newProject(): void {
    this.selectedProject = {
      id: 0,
      projectCategory: 'DesignAndProgramming',
      projectType: 'FullStackApplication',
      name: '',
      shortSynopsis: '',
      description: '',
    };
    this.isCreating = true;
    this.clearMessages();
  }

  saveProject(): void {
    if (!this.selectedProject || !this.isValid(this.selectedProject)) return;
    this.isSaving = true;
    this.clearMessages();
    const request = this.isCreating
      ? this.loadDataService.createData(this.selectedProject)
      : this.loadDataService.updateData(this.selectedProject.id, this.selectedProject);

    this.subscriptions.add(request.pipe(
      timeout(10000),
      finalize(() => {
        this.isSaving = false;
        this.changeDetector.markForCheck();
      }),
    ).subscribe({
      next: (saved) => {
        this.selectedProject = { ...saved };
        this.isCreating = false;
        this.successMessage = 'Project saved successfully.';
      },
      error: (error) => {
        if (error?.name === 'TimeoutError') {
          this.errorMessage = 'The save took too long. Refresh the list before trying again.';
        } else if (error?.status === 0) {
          this.errorMessage = 'The API could not be reached. Check that the server is running.';
        } else {
          this.errorMessage = typeof error?.error === 'string'
            ? error.error
            : error?.error?.title || 'The project could not be saved.';
        }
      },
    }));
  }

  deleteProject(): void {
    if (!this.canDelete || !this.selectedProject) return;
    const project = this.selectedProject;
    if (!window.confirm(`Delete “${project.name}”? This cannot be undone.`)) return;
    this.isSaving = true;
    this.clearMessages();
    this.subscriptions.add(this.loadDataService.deleteData(project.id).pipe(
      timeout(10000),
      finalize(() => {
        this.isSaving = false;
        this.changeDetector.markForCheck();
      }),
    ).subscribe({
      next: () => {
        this.selectedProject = this.projects.length ? { ...this.projects[0] } : null;
        this.successMessage = 'Project deleted.';
      },
      error: (error) => {
        this.errorMessage = error?.error || 'The project could not be deleted.';
      },
    }));
  }

  resetEditor(): void {
    if (this.isCreating) this.newProject();
    else {
      const original = this.projects.find((project) => project.id === this.selectedProject?.id);
      if (original) this.selectedProject = { ...original };
    }
    this.clearMessages();
  }

  async copyJson(): Promise<void> {
    await navigator.clipboard.writeText(this.jsonPreview);
    this.copied = true;
    window.setTimeout(() => this.copied = false, 1600);
  }

  downloadJson(): void {
    const blob = new Blob([JSON.stringify(this.projects, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'projects.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  trackById(_index: number, project: Project): number {
    return project.id;
  }

  categoryLabel(value: string): string {
    return this.categories.find((category) => category.value === value)?.label ?? value;
  }

  typeLabel(value: string): string {
    return Object.values(this.projectTypesByCategory).flat()
      .find((type) => type.value === value)?.label ?? value;
  }

  private isValid(project: Project): boolean {
    if (!project.name.trim() || !project.shortSynopsis.trim() || !project.description.trim()) {
      this.errorMessage = 'Name, synopsis, and description are required.';
      return false;
    }
    const allowedTypes = this.projectTypesByCategory[project.projectCategory] ?? [];
    if (!allowedTypes.some((type) => type.value === project.projectType)) {
      this.errorMessage = 'Choose a project type that matches the category.';
      return false;
    }
    return true;
  }

  private clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }


}

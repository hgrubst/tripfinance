import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ActivatedRoute, ActivatedRouteSnapshot, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { BehaviorSubject, Subject, filter, first, lastValueFrom } from 'rxjs';
import { Project } from 'src/app/model/Project';

const LAST_SELECTED_PROJECT_STORAGE_KEY = 'tf-last-selected-project'

@UntilDestroy()
@Injectable({
  providedIn: 'root'
})
export class ProjectService {

  projects$ = new BehaviorSubject<Project[]>([]);
  currentProject$ = new BehaviorSubject<Project>({
    id: "",
    name: "",
    createdAt: new Date(),
    updatedAt: new Date()
  });

  constructor(private http: HttpClient, private router: Router, private route : ActivatedRoute) {
    console.log("ProjectService constructor")
  }

  /**
   * Returns the default project usually used as the first one to select when page loads
   * This tries to load a project from session storage and falls back to first one if not found
   * @param projects 
   */
  getDefaultProject(projects: Project[]) {
    const lastSelectedProjectAsString = sessionStorage.getItem(LAST_SELECTED_PROJECT_STORAGE_KEY);
    if (lastSelectedProjectAsString) {
      try {
        const lastSelectedProject = JSON.parse(lastSelectedProjectAsString) as Project;
        return projects.find(p => p.id === lastSelectedProject.id)
      } catch (e) {
        console.error("Could not restore last selected project", e)
      }
    }
    return projects[0];
  }

  getCurrentProject() {
    //Allows to get the current project in a sync way which is convenient.
    //Careful as it relies on subscribe being executed synchronously which seems to be ok but beware if it was to change
    console.log("getCurrentProject 0")
    let currentProject!: Project;
    this.getCurrentProject$().subscribe(p => {
      currentProject = p
      console.log("getCurrentProject 1")
    });
    console.log("getCurrentProject 2")
    return currentProject;
  }

  getCurrentProject$() {
    //convient as it destroys and filters empty project
    return this.currentProject$.pipe(untilDestroyed(this), filter(p => !!p.id))
  }

  async getProjects() {
    const projects = await lastValueFrom(this.http.get<Project[]>("/api/finance/project"));
    this.projects$.next(projects);
    return projects;
  }

  createProject(project: CreateProjectRequest) {
    return lastValueFrom(this.http.post<Project>("/api/finance/project", project))
  }

  updateProject(projectId: string, updateProjectRequest: UpdateProjectRequest) {
    return lastValueFrom(this.http.put<Project>(`/api/finance/project/${projectId}`, updateProjectRequest))
  }

  async switchProject(project: Project) {
    this.currentProject$.next(project);
    sessionStorage.setItem(LAST_SELECTED_PROJECT_STORAGE_KEY, JSON.stringify(project))
  }
}

interface CreateProjectRequest extends UpdateProjectRequest { }
interface UpdateProjectRequest {
  name: string
}
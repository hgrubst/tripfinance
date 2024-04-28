import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { BehaviorSubject, Subject, filter, first, lastValueFrom } from 'rxjs';
import { Project } from 'src/app/model/Project';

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

  constructor(private http: HttpClient) {
    console.log("ProjectService constructor")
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

  createProject(project: Project) {
    return lastValueFrom(this.http.post<Project>("/api/finance/project", project))
  }

  switchProject(project: Project) {
    this.currentProject$.next(project);
  }
}

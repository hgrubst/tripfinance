import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Project } from 'src/app/model/Project';
import { ProjectService } from 'src/app/service/project/project.service';


@UntilDestroy()
@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {

  projects!: Project[];
  currentProject!: Project;

  constructor(private projectService: ProjectService) {
    this.projectService.projects$.pipe(untilDestroyed(this)).subscribe(p => {
      this.projects = p;
    });
    this.projectService.currentProject$.pipe(untilDestroyed(this)).subscribe(p => {
      this.currentProject = p;
    });
  }

  ngOnInit(): void {
    this.projectService.getProjects().then((projects) => {
      //select first project to initialize the first time
      const projectToSelect = this.projectService.getDefaultProject(projects)
      if (projectToSelect) {
        this.projectService.switchProject(projectToSelect)
      }
    });
  }

  onProjectClicked(project : Project){
    this.projectService.switchProject(project);
  }

}

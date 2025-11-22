import { Component, OnInit } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { Project } from 'src/app/model/Project';
import { ProjectService } from 'src/app/service/project/project.service';
import { ProjectEditComponent } from '../project-edit/project-edit.component';

@Component({
  selector: 'app-project-list',
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.css']
})
export class ProjectListComponent implements OnInit {

  projects!: Project[];

  constructor(private projectService: ProjectService, private modalService: BsModalService) { }

  ngOnInit(): void {
    this.projectService.getProjects().then(p => this.projects = p)
  }

  onAddProjectClicked() {
    const modal = this.modalService.show(ProjectEditComponent, {
      class: "modal-lg",
      initialState: {
        project: {
          id : "",
          name : "",
          createdAt: new Date(),
          updatedAt : new Date()
        }
      }
    })

    modal.onHide?.subscribe(() => {
      this.onRefreshClicked()
    })
  }

  onProjectEdit(project : Project){
    const modal = this.modalService.show(ProjectEditComponent, {
      class: "modal-lg",
      initialState: {
        project
      }
    })

    modal.onHide?.subscribe(() => {
      this.onRefreshClicked()
    })
  }

  onRefreshClicked() {
    this.projectService.getProjects().then(p => this.projects = p)
  }
}

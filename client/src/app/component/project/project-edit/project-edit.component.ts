import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { Project } from 'src/app/model/Project';
import { ProjectService } from 'src/app/service/project/project.service';

@Component({
  selector: 'app-project-edit',
  templateUrl: './project-edit.component.html',
  styleUrls: ['./project-edit.component.css']
})
export class ProjectEditComponent implements OnInit {

  @Input()
  project!: Project

  projectForm!: FormGroup;

  constructor(private projectService: ProjectService, private modal: BsModalRef) { }


  ngOnInit(): void {

    this.projectForm = new FormGroup({
      name: new FormControl(this.project?.name, Validators.required)
    })

  }

  async onFormSubmit() {
    if (this.projectForm.valid) {
      if (this.project.id) {
        await this.projectService.updateProject(this.project.id, this.projectForm.value)
      } else {
        await this.projectService.createProject(this.projectForm.value)
      }

      this.modal.hide()
    }
  }
}

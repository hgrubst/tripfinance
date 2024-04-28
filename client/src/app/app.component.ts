import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { Project } from './model/Project';
import { ProjectService } from './service/project/project.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'trip-finance-client';
  currentProject$: Observable<Project>;

  constructor(private projectService: ProjectService) {
    this.currentProject$ = this.projectService.getCurrentProject$()
  }

  ngOnInit() {
  }
}

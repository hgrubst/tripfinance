import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CategoryListComponent } from './components/category/category-list/category-list.component';

const routes: Routes = [

  {
    path: 'category',
    children: [
      {
        path: "list",
        component: CategoryListComponent
      }
    ],
  },
  { path: '**', redirectTo: 'category/list', pathMatch: 'full' }


];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

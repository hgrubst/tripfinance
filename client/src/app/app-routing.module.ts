import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CategoryListComponent } from './component/category/category-list/category-list.component';
import { ReportComponent } from './component/report/report/report.component';
import { TransactionListComponent } from './component/transaction/transaction-list/transaction-list.component';
import { TransactionImportListComponent } from './component/transactionImport/transaction-import-list/transaction-import-list.component';
import { ProjectListComponent } from './component/project/project-list/project-list.component';

const routes: Routes = [

  {
    path: 'report',
    children: [
      {
        path: "main",
        component: ReportComponent
      }
    ],
  },
  {
    path: 'category',
    children: [
      {
        path: "list",
        component: CategoryListComponent
      }
    ],
  },
  {
    path: 'project',
    children: [
      {
        path: "list",
        component: ProjectListComponent
      }
    ],
  },
  {
    path: 'transaction',
    children: [
      {
        path: "list",
        component: TransactionListComponent
      }
    ],
  },
  {
    path: 'transaction-import',
    children: [
      {
        path: "list",
        component: TransactionImportListComponent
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

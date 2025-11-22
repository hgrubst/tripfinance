import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CategoryListComponent } from './component/category/category-list/category-list.component';
import { SidebarComponent } from './component/sidebar/sidebar.component';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { ModalModule } from 'ngx-bootstrap/modal';
import { TypeaheadModule } from 'ngx-bootstrap/typeahead';
import { CategoryEditComponent } from './component/category/category-edit/category-edit.component';
import { ReportComponent } from './component/report/report/report.component';
import { TransactionListComponent } from './component/transaction/transaction-list/transaction-list.component';
import { TransactionImportListComponent } from './component/transactionImport/transaction-import-list/transaction-import-list.component';
import { ProjectListComponent } from './component/project/project-list/project-list.component';
import { ProjectEditComponent } from './component/project/project-edit/project-edit.component';
@NgModule({
  declarations: [
    AppComponent,
    SidebarComponent,
    CategoryListComponent,
    CategoryEditComponent,
    TransactionListComponent,
    TransactionImportListComponent,
    ReportComponent,
    ProjectListComponent,
    ProjectEditComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    ModalModule.forRoot(),
    BsDropdownModule.forRoot(),
    TypeaheadModule.forRoot(),
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }

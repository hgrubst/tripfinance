import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { SidebarComponent } from './component/sidebar/sidebar.component';
import { CategoryListComponent } from './component/category/category-list/category-list.component';

import { ModalModule } from 'ngx-bootstrap/modal';
import { CategoryEditComponent } from './component/category/category-edit/category-edit.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TransactionListComponent } from './component/transaction/transaction-list/transaction-list.component';
import { TransactionImportListComponent } from './component/transactionImport/transaction-import-list/transaction-import-list.component';
import { ReportComponent } from './component/report/report/report.component';
@NgModule({
  declarations: [
    AppComponent,
    SidebarComponent,
    CategoryListComponent,
    CategoryEditComponent,
    TransactionListComponent,
    TransactionImportListComponent,
    ReportComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    ModalModule.forRoot()

  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }

import { Component, OnInit } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { first } from 'rxjs';
import { Category } from 'src/app/model/Category';
import { Transaction } from 'src/app/model/Transaction';
import { CategoryService } from 'src/app/service/category/category.service';
import { TransactionService } from 'src/app/service/transaction/transaction.service';
import { TransactionImportService } from 'src/app/service/transactionImport/transaction-import.service';

@Component({
  selector: 'app-transaction-list',
  templateUrl: './transaction-list.component.html',
  styleUrls: ['./transaction-list.component.css']
})
export class TransactionListComponent implements OnInit {

  transactions!: Transaction[];
  categories!: Category[];
  showPotentialDupsOnly = false

  constructor(private transactionService: TransactionService, private categoryService: CategoryService) { }

  ngOnInit(): void {
    this.searchTransactions()
    this.categoryService.getCategories().then(cat => this.categories = cat)
  }


  onRefreshClicked() {
    this.searchTransactions()
  }

  async onCategorySelected(transactionId: string, event: Event) {
    this.transactionService.updateTransactionCategory(transactionId, (event.target as any).value)
  }

  private searchTransactions() {
    this.transactionService.getTransactions({ potentialDups: this.showPotentialDupsOnly }).then(cat => this.transactions = cat)
  }

  async markConfirmedNotDup(id: string) {
    await this.transactionService.markConfirmedNotDup(id)
    this.searchTransactions()
  }
  
  async deleteConfirmedDup(id: string) {
    await this.transactionService.deleteConfirmedDup(id)
    this.searchTransactions()
  }




}

import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TypeaheadMatch } from 'ngx-bootstrap/typeahead';
import { Category } from 'src/app/model/Category';
import { Project } from 'src/app/model/Project';
import { Transaction } from 'src/app/model/Transaction';
import { CategoryService } from 'src/app/service/category/category.service';
import { ProjectService } from 'src/app/service/project/project.service';
import { TransactionService } from 'src/app/service/transaction/transaction.service';

@UntilDestroy()
@Component({
  selector: 'app-transaction-list',
  templateUrl: './transaction-list.component.html',
  styleUrls: ['./transaction-list.component.css']
})
export class TransactionListComponent implements OnInit {

  transactions!: Transaction[];
  suggestedCategories: { [transactionId: string]: Category } = {};
  categories!: Category[];
  showPotentialDupsOnly = false
  showUncategorisedOnly = false
  categoryId = ""

  constructor(private transactionService: TransactionService, private categoryService: CategoryService, private projectService: ProjectService) {
    this.projectService.getCurrentProject$().subscribe(p => {
      this.onRefreshClicked()
    })
  }

  ngOnInit(): void {
    this.categoryService.getCategories().then(cat => this.categories = cat)
  }


  onRefreshClicked() {
    this.searchTransactions()
  }

  async onCategorySelected(transactionId: string, event: Event) {
    const transaction = await this.transactionService.updateTransactionCategory(transactionId, (event.target as any).value);
    this.refreshTransaction(transactionId, transaction)
  }

  private searchTransactions() {
    let filter = {
      potentialDups: this.showPotentialDupsOnly,
      uncategorised: this.showUncategorisedOnly ? true : undefined,
      categoryId: this.categoryId || undefined
    } as { [key: string]: any }
    filter = Object.keys(filter).filter(k => filter[k] !== undefined).reduce((prev, curr) => Object.assign(prev, { [curr]: filter[curr] }), {})
    this.transactionService.search(filter).then(fetchedTransactions => {
      this.transactions = fetchedTransactions;
      this.suggestedCategories = fetchedTransactions.filter(t => !t.categoryId).reduce((prev, curr) => Object.assign(prev, { [curr.id]: this.transactionService.getSuggestedTransactionCategory(curr, this.categories) }), {})
    })
  }



  async markConfirmedNotDup(id: string) {
    await this.transactionService.markConfirmedNotDup(id)
    this.searchTransactions()
  }

  async deleteConfirmedDup(id: string) {
    await this.transactionService.deleteConfirmedDup(id)
    this.searchTransactions()
  }

  async onIgnoreClicked(id: string, on: boolean) {
    if (on) {
      await this.transactionService.ignore(id)
    } else {
      await this.transactionService.unIgnore(id)
    }
    this.searchTransactions()
  }

  async onHighlightClicked(id: string, level: number) {
    await this.transactionService.highlight(id, level)
    this.searchTransactions()
  }

  async onAcceptSuggestedCategoryClicked(transaction: typeof this.transactions[0]) {
    const response = await this.transactionService.updateTransactionCategory(transaction.id, this.suggestedCategories[transaction.id]?.id);
    // await this.searchTransactions();
    this.refreshTransaction(transaction.id, response)
    delete this.suggestedCategories[transaction.id];
  }

  refreshTransaction(transactionId: string, newTransaction: Transaction) {
    const index = this.transactions.findIndex(t => t.id === transactionId);
    this.transactions.splice(index, 1, newTransaction)
  }

}

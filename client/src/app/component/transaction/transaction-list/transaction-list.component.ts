import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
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
    this.transactionService.updateTransactionCategory(transactionId, (event.target as any).value)
  }

  private searchTransactions() {
    let filter = {
      potentialDups: this.showPotentialDupsOnly,
      uncategorised: this.showUncategorisedOnly ? true : undefined,
      categoryId: this.categoryId || undefined
    }
    for (const key in filter) {
      if (Object.prototype.hasOwnProperty.call(filter, key)) {
        const element = (filter as any)[key];
        if (element === undefined) {
          delete (filter as any)[key]
        }

      }
    }
    this.transactionService.search(filter).then(cat => this.transactions = cat)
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


}

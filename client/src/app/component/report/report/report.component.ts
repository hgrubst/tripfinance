import { Component, OnInit } from '@angular/core';
import { filter, first } from 'rxjs';
import { Category } from 'src/app/model/Category';
import { Transaction } from 'src/app/model/Transaction';
import { CategoryService } from 'src/app/service/category/category.service';
import { TransactionService } from 'src/app/service/transaction/transaction.service';

@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.css']
})
export class ReportComponent implements OnInit {

  transactions!: Transaction[];

  totalByCategoryDateFilter !: Date
  totalByCategoryReport!: { [categoryId: string]: { total: number } }

  categoriesById!: { [id: string]: Category };
  categories!: Category[];

  constructor(private transactionService: TransactionService, private categoryService: CategoryService) {


  }

  ngOnInit(): void {
    Promise.all([this.transactionService.getTransactions(), this.categoryService.getCategories()]).then(res => {
      this.transactions = res[0]
      this.categories = res[1]
      this.categoriesById = this.categories.reduce((prev, curr) => Object.assign(prev, { [curr.id]: curr }), {})

      this.generateReports()

    })
  }

  generateReports() {



    this.totalByCategoryReport = {}

    let filteredTransactions = [...this.transactions]
    if (this.totalByCategoryDateFilter) {
      filteredTransactions = filteredTransactions.filter(t => new Date(t.date).getTime() >= new Date(this.totalByCategoryDateFilter).getTime())
    }
    const categories = filteredTransactions.map(t => t.categoryId)

    for (let c of categories) {
      this.totalByCategoryReport[c] = {
        total: filteredTransactions.filter(t => t.categoryId == c).reduce((prev, curr) => prev + curr.amount, 0)
      }
    }

  }

}

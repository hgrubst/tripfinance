import { Component, OnInit } from '@angular/core';
import { filter, orderBy, sortBy, sumBy, uniq, uniqBy, uniqWith } from 'lodash'
import { Category } from 'src/app/model/Category';
import { Transaction } from 'src/app/model/Transaction';
import { CategoryService } from 'src/app/service/category/category.service';
import { TransactionService } from 'src/app/service/transaction/transaction.service';
import * as moment from 'moment';
import { ProjectService } from 'src/app/service/project/project.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Project } from 'src/app/model/Project';

@UntilDestroy()
@Component({
  selector: 'app-report',
  templateUrl: './report.component.html',
  styleUrls: ['./report.component.css']
})
export class ReportComponent implements OnInit {

  transactions!: Transaction[];

  totalByCategoryFromDateFilter !: string
  totalByCategoryToDateFilter !: string

  minDateOfFilteredTransactions!: string
  maxDateOfFilteredTransactions!: string
  numberOfDaysInFilteredPeriod: number = 0

  totalByCategoryReport!: {
    lines: {
      category: Category
      total: number,
      count: number,
      dailyAvg: number
    }[]

    total: {
      total: number,
      count: number,
      dailyAvg: number
    }

  }


  categoriesById!: { [id: string]: Category };
  categories!: Category[];

  currentProject!: Project


  constructor(private projectService: ProjectService, private transactionService: TransactionService, private categoryService: CategoryService) {
    this.projectService.getCurrentProject$().subscribe(async p => {
      await this.refreshReportData();
    })
  }
  
  ngOnInit(): void {
    
  }
  
  refreshReportData(){
    Promise.all([this.transactionService.search(), this.categoryService.getCategories()]).then(res => {
      this.transactions = res[0]
      this.categories = res[1]
      this.categoriesById = this.categories.reduce((prev, curr) => Object.assign(prev, { [curr.id]: curr }), {})
  
      this.generateReports()
    })
  }

  generateReports() {
    console.log("----0")
    this.totalByCategoryReport = { lines: [], total: { total: 0, count: 0, dailyAvg: 0 } }
    
    let filteredTransactions = [...this.transactions].filter(t => !!t.category && !t.ignore)
    if (this.totalByCategoryFromDateFilter) {
      filteredTransactions = filteredTransactions.filter(t => moment(t.date).isSameOrAfter(this.totalByCategoryFromDateFilter))
    }
    if (this.totalByCategoryToDateFilter) {
      filteredTransactions = filteredTransactions.filter(t => moment(t.date).isBefore(this.totalByCategoryToDateFilter))
    }
    filteredTransactions = orderBy(filteredTransactions, t => moment(t.date))
    
    this.minDateOfFilteredTransactions = filteredTransactions[0]?.date ?? new Date()
    this.maxDateOfFilteredTransactions = filteredTransactions[filteredTransactions.length - 1]?.date ?? new Date()
    this.numberOfDaysInFilteredPeriod = moment(this.maxDateOfFilteredTransactions).diff(this.minDateOfFilteredTransactions, 'days') + 1
    
    const transactionsCategories = uniqBy(filteredTransactions.map(t => t.category), c => c.id)
    
    for (let c of transactionsCategories) {
      const categoryTransactions = orderBy(filteredTransactions.filter(t => t.categoryId === c.id), t => new Date(t.date))
      const minDateOfCategoryTransactions = filteredTransactions[0].date
      const maxDateOfCategoryTransactions = filteredTransactions[filteredTransactions.length - 1].date
      const numberOfDaysInCategoryPeriod = moment(maxDateOfCategoryTransactions).diff(minDateOfCategoryTransactions, 'days') + 1
      
      this.totalByCategoryReport.lines.push({
        count: categoryTransactions.length,
        category: c,
        total: sumBy(categoryTransactions, t => t.amount),
        dailyAvg: sumBy(categoryTransactions, t => t.amount) / (categoryTransactions.length === 0 ? 0 : numberOfDaysInCategoryPeriod)
        
      })
    }
    this.totalByCategoryReport.lines.sort((a, b) => a.total - b.total)
    this.totalByCategoryReport.total = {
      count: filteredTransactions.length,
      total: sumBy(filteredTransactions, t => t.amount),
      dailyAvg: sumBy(filteredTransactions, t => t.amount) / (filteredTransactions.length === 0 ? 0 : this.numberOfDaysInFilteredPeriod)
    }

  }

  setDates(filter: 'thisMonth' | 'lastMonth' | '2MonthsAgo' | 'thisWeek' | 'lastWeek' | '2WeeksAgo') {
    switch (filter) {
      case 'thisMonth': {
        this.totalByCategoryFromDateFilter = moment().startOf('month').format('YYYY-MM-DD')
        this.totalByCategoryToDateFilter = ""
        break;
      }
      case 'lastMonth': {
        this.totalByCategoryFromDateFilter = moment().subtract(1, 'month').startOf('month').format('YYYY-MM-DD')
        this.totalByCategoryToDateFilter = moment().subtract(1, 'month').endOf('month').format('YYYY-MM-DD')
        break;
      }
      case '2MonthsAgo': {
        this.totalByCategoryFromDateFilter = moment().subtract(2, 'month').startOf('month').format('YYYY-MM-DD')
        this.totalByCategoryToDateFilter = moment().subtract(2, 'month').endOf('month').format('YYYY-MM-DD')
        break;
      }
      case 'thisWeek': {
        this.totalByCategoryFromDateFilter = moment().startOf('week').format('YYYY-MM-DD')
        this.totalByCategoryToDateFilter = ""
        break;
      }
      case 'lastWeek': {
        this.totalByCategoryFromDateFilter = moment().subtract(1, 'week').startOf('week').format('YYYY-MM-DD')
        this.totalByCategoryToDateFilter = moment().subtract(1, 'week').endOf('week').format('YYYY-MM-DD')
        break;
      }
      case '2WeeksAgo': {
        this.totalByCategoryFromDateFilter = moment().subtract(2, 'week').startOf('week').format('YYYY-MM-DD')
        this.totalByCategoryToDateFilter = moment().subtract(2, 'week').endOf('week').format('YYYY-MM-DD')
        break;
      }
    }
    this.generateReports()

  }

}

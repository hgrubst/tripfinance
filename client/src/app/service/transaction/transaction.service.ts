import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { Transaction } from 'src/app/model/Transaction';
import { ProjectService } from '../project/project.service';
import { Category } from 'src/app/model/Category';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  constructor(private http: HttpClient, private projectService: ProjectService) { }

  search(filter?: {
    potentialDups?: boolean,
    uncategorised?: boolean
    highlight?: boolean,
    ignore?: boolean,
    categoryId?: string,
  }) {
    const projectId = this.projectService.getCurrentProject().id;
    return lastValueFrom(this.http.get<Transaction[]>("/api/finance/transaction", { params: { ...filter, projectId } ?? {} }))
  }

  updateTransactionCategory(transactionId: string, categoryId: string) {
    return lastValueFrom(this.http.put<Transaction>(`/api/finance/transaction/${transactionId}/category`, { categoryId }))
  }

  deleteConfirmedDup(transactionId: string) {
    return lastValueFrom(this.http.delete<Transaction>(`/api/finance/transaction/${transactionId}/deleteConfirmedDup`))
  }

  markConfirmedNotDup(transactionId: string) {
    return lastValueFrom(this.http.put<Transaction>(`/api/finance/transaction/${transactionId}/category/markConfirmedNotDup`, {}))
  }

  highlight(transactionId: string, level: number) {
    return lastValueFrom(this.http.put<Transaction>(`/api/finance/transaction/${transactionId}/highlight/${level}`, {}))
  }
  ignore(transactionId: string) {
    return lastValueFrom(this.http.put<Transaction>(`/api/finance/transaction/${transactionId}/ignore`, {}))
  }
  unIgnore(transactionId: string) {
    return lastValueFrom(this.http.put<Transaction>(`/api/finance/transaction/${transactionId}/unignore`, {}))
  }

  getSuggestedTransactionCategory(transaction: Transaction, categories: Category[]) {
    const suggestionMapping = {
      "coffee": ["Snacks"]
    } as { [key: string]: string[] }

    let suggestedCategory = categories.find(c => {
      //if import category matches an existing one, return this one
      if (c.name === transaction.importCategory) {
        return true;
      }
      if (suggestionMapping[transaction.importCategory]?.includes(c.name)) {
        return true;
      }
      return false;
    });


    if (!suggestedCategory) {
      //look based on description
      if (transaction.transactionDetails.match(/Faranak/)) {
        suggestedCategory = categories.find(c => c.name === "Rent")
      }
      if (transaction.transactionDetails.match(/Hair/)) {
        suggestedCategory = categories.find(c => c.name === "Self Care & Wellness")
      }
      if (transaction.transactionDetails.match(/Wine|Cellar/)) {
        suggestedCategory = categories.find(c => c.name === "Bottle shop")
      }
      if (transaction.transactionDetails.match(/Allianz|AAMI|GIO/i)) {
        suggestedCategory = categories.find(c => c.name === "Insurance")
      }
    }

    return suggestedCategory;
  }

}

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { Transaction } from 'src/app/model/Transaction';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  constructor(private http: HttpClient) { }

  search(filter?: {
    potentialDups?: boolean,
    uncategorised?: boolean
    highlight?: boolean,
    ignore?: boolean,
    categoryId?: string,
  }) {
    return lastValueFrom(this.http.get<Transaction[]>("/api/finance/transaction", { params: filter ?? {} }))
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

}

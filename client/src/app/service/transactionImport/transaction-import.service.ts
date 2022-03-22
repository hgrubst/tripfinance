import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TransactionImport } from 'src/app/model/TransactionImport';

@Injectable({
  providedIn: 'root'
})
export class TransactionImportService {
  constructor(private http: HttpClient) { }

  getTransactionImports() {
    return this.http.get<TransactionImport[]>("/api/finance/transactionImport")
  }
}

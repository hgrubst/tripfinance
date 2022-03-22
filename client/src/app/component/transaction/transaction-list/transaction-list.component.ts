import { Component, OnInit } from '@angular/core';
import { BsModalService } from 'ngx-bootstrap/modal';
import { first } from 'rxjs';
import { Transaction } from 'src/app/model/Transaction';
import { TransactionService } from 'src/app/service/transaction/transaction.service';
import { TransactionImportService } from 'src/app/service/transactionImport/transaction-import.service';

@Component({
  selector: 'app-transaction-list',
  templateUrl: './transaction-list.component.html',
  styleUrls: ['./transaction-list.component.css']
})
export class TransactionListComponent implements OnInit {

  transactions!: Transaction[];

  constructor(private transactionService: TransactionService, private transactionImportService: TransactionImportService) { }

  ngOnInit(): void {

    this.transactionService.getTransactions().pipe(first()).subscribe(cat => this.transactions = cat)

  }


  onRefreshClicked() {
    this.transactionService.getTransactions().pipe(first()).subscribe(cat => this.transactions = cat)
  }

  async onFileSelected(event: any) {
    if (!event) {
      return;
    }

    let file : File = event.srcElement.files[0];
    const bankImport = await this.transactionImportService.importTransactions(file);

    alert(`File imported successfully ${bankImport.importedCount} transactions imported, ${bankImport.duplicatedCount} duplicates`)
  }
}

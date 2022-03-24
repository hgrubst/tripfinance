import { Component, OnInit } from '@angular/core';
import { first } from 'rxjs';
import { TransactionImport } from 'src/app/model/TransactionImport';
import { TransactionImportService } from 'src/app/service/transactionImport/transaction-import.service';

@Component({
  selector: 'app-transaction-import-list',
  templateUrl: './transaction-import-list.component.html',
  styleUrls: ['./transaction-import-list.component.css']
})
export class TransactionImportListComponent implements OnInit {
  transactionImports!: TransactionImport[];

  constructor(private transactionImportService: TransactionImportService) { }

  ngOnInit(): void {

    this.transactionImportService.getTransactionImports().pipe(first()).subscribe(ti => this.transactionImports = ti)

  }


  onRefreshClicked() {
    this.transactionImportService.getTransactionImports().pipe(first()).subscribe(ti => this.transactionImports = ti)
  }

  async onFileSelected(event: any) {
    if (!event) {
      return;
    }

    let file: File = event.srcElement.files[0];
    const bankImport = await this.transactionImportService.importTransactions(file);

    alert(`File imported successfully ${bankImport.importedCount} transactions imported, ${bankImport.importedPotentialDupCount} transactions potential dups, ${bankImport.duplicatedCount} duplicates`)
    this.onRefreshClicked()
  }

}

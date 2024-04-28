import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { TransactionImport } from 'src/app/model/TransactionImport';
import { ProjectService } from 'src/app/service/project/project.service';
import { TransactionImportService } from 'src/app/service/transactionImport/transaction-import.service';

@UntilDestroy()
@Component({
  selector: 'app-transaction-import-list',
  templateUrl: './transaction-import-list.component.html',
  styleUrls: ['./transaction-import-list.component.css']
})
export class TransactionImportListComponent implements OnInit {
  transactionImports!: TransactionImport[];

  constructor(private transactionImportService: TransactionImportService, private projectService: ProjectService) {
    this.projectService.getCurrentProject$().subscribe(p => {
      this.onRefreshClicked()
    })
  }

  ngOnInit(): void {
  }


  onRefreshClicked() {
    this.transactionImportService.getTransactionImports().then(ti => this.transactionImports = ti)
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

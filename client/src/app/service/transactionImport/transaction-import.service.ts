import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { TransactionImport } from 'src/app/model/TransactionImport';
import { ProjectService } from '../project/project.service';

@Injectable({
  providedIn: 'root'
})
export class TransactionImportService {
  constructor(private http: HttpClient, private projectService: ProjectService) { }

  getTransactionImports() {
    const projectId = this.projectService.getCurrentProject().id;
    return lastValueFrom(this.http.get<TransactionImport[]>("/api/finance/transactionImport", { params: { projectId } }))
  }
  
  async importTransactions(file: File) {
    const projectId = this.projectService.getCurrentProject().id;
    const fileAsText = await this.getFileAsText(file);

    return lastValueFrom(this.http.post<TransactionImport>(`/api/finance/transactionImport`, {
      file: fileAsText,
      projectId
    },
      // { headers: <any>{ 'Content-Type': 'text/plain' } } // text/plain is what the WAF likes
    ))
  }

  private getFileAsText(file: File) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsText(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  }
}



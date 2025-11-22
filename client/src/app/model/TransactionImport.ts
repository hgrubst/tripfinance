import { Project } from "./Project"

export enum TransactionImportStatus {
    IMPORTED = "IMPORTED",
    IMPORTED_POTENTIAL_DUP = "IMPORTED_POTENTIAL_DUP",
    DUP = "DUP"
}

export interface FileTransaction {
    _id: string,
    date: Date,
    amount: number,
    accountNumber: string,
    transactionType: string,
    transactionDetails: string,
    balance: number,
    category: string, //the category in the file, different to the categories defined in the app
    merchantName: string,
    status: TransactionImportStatus,
    transactionId: string
}

export interface TransactionImport {
    id: string,
    importedOn: Date,
    fileTransactions: FileTransaction[],
    processedCount: number
    duplicatedCount: number
    importedPotentialDupCount: number
    importedCount: number,
    earliestTransaction ?: Date,
    latestTransaction ?: Date,
    projectId : string,
    project : Project
}
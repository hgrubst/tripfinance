import { Category } from "./Category";
import { Project } from "./Project";

export interface Transaction {
    id: string,
    date: string,
    amount: number,
    accountNumber: string,
    transactionType: string,
    transactionDetails: string,
    balance: number,
    categoryId: string,
    category: Category,
    importCategory: string,
    merchantName: string,
    potentialDuplicateOfTransactionId?: string,
    potentialDuplicateOfTransaction?: Transaction
    duplicates: {
        date: string,
        amount: Number,
        accountNumber: String,
        transactionType: String,
        transactionDetails: String,
        balance: Number,
        category: String,
        merchantName: String,
    }[],
    highlight: number,
    ignore: boolean,
    projectId : string,
    project : Project

}
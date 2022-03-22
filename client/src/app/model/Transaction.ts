import { Category } from "./Category";

export interface Transaction {
    id: string,
    date: Date,
    amount: number,
    accountNumber: string,
    transactionType: string,
    transactionDetails: string,
    balance: number,
    categoryId: string,
    category: Category,
    merchantName: string,
}
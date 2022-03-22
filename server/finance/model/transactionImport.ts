import { model, Schema } from 'mongoose';
import * as uuid from 'uuid';

export enum TransactionImportStatus {
    IMPORTED = "IMPORTED",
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

export interface ITransactionImport {
    _id: string,
    importedOn: Date,
    fileTransactions: FileTransaction[]
}

const schema = new Schema<ITransactionImport>({
    _id: { type: String, default: uuid.v4 },
    fileTransactions: [new Schema({
        amount: Number,
        accountNumber: String,
        transactionType: String,
        transactionDetails: String,
        balance: Number,
        categoryId: String,
        merchantName: String,
        status: { type: String, enum: TransactionImportStatus },
        transactionId: String
    }, { _id: false })]
});


export const TransactionImport = model<ITransactionImport>('TransactionImport', schema);

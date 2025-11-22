import { model, Schema } from 'mongoose';
import * as uuid from 'uuid';
import { getOrUndefined } from '../../common/utils/objectUtils';
import { IProject } from './project';

export enum TransactionImportStatus {
    IMPORTED = "IMPORTED",
    IMPORTED_POTENTIAL_DUP = "IMPORTED_POTENTIAL_DUP",
    DUP = "DUP"
}

export interface FileTransaction {
    date: Date,
    amount: number,
    accountNumber: string,
    transactionType: string,
    transactionDetails: string,
    balance: number,
    category: string, //the category in the file, different to the categories defined in the app
    merchantName: string,
    status: TransactionImportStatus,
    transactionId: string | undefined,
}

export interface ITransactionImport {
    _id: string,
    importedOn: Date,
    fileTransactions: FileTransaction[],
    parseErrors: any[],
    processedCount: number
    duplicatedCount: number
    importedPotentialDupCount: number
    importedCount: number,
    projectId: string,
    readonly project: IProject,
}

const schema = new Schema<ITransactionImport>({
    _id: { type: String, default: uuid.v4 },
    importedOn: Date,
    projectId: String,
    fileTransactions: [new Schema({
        date: Date,
        amount: Number,
        accountNumber: String,
        transactionType: String,
        transactionDetails: String,
        balance: Number,
        categoryId: String,
        merchantName: String,
        status: { type: String, enum: TransactionImportStatus },
        transactionId: String,
    }, { _id: false })],
    parseErrors: Schema.Types.Mixed,
}, { timestamps: true, optimisticConcurrency: true });

schema.virtual('earliestTransaction').get(function (this: ITransactionImport) {
    return ((this.fileTransactions ?? [])).sort((a, b) => a.date.getTime() - b.date.getTime())[0]?.date;
})
schema.virtual('latestTransaction').get(function (this: ITransactionImport) {
    return ((this.fileTransactions ?? [])).sort((a, b) => b.date.getTime() - a.date.getTime())[0]?.date;
})

schema.virtual('processedCount').get(function (this: ITransactionImport) {
    return ((this.fileTransactions ?? [])).length
})
schema.virtual('duplicatedCount').get(function (this: ITransactionImport) {
    return (this.fileTransactions ?? []).filter(t => t.status === TransactionImportStatus.DUP).length
})
schema.virtual('importedPotentialDupCount').get(function (this: ITransactionImport) {
    return (this.fileTransactions ?? []).filter(t => t.status === TransactionImportStatus.IMPORTED_POTENTIAL_DUP).length
})
schema.virtual('importedCount').get(function (this: ITransactionImport) {
    return (this.fileTransactions ?? []).filter(t => t.status === TransactionImportStatus.IMPORTED).length
})

//joins
schema.virtual('project', { ref: 'Project', localField: 'projectId', foreignField: '_id', justOne: true, get: getOrUndefined })


export const TransactionImport = model<ITransactionImport>('TransactionImport', schema);

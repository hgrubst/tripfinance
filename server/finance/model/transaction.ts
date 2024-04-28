import { model, Schema, Document } from 'mongoose';
import * as uuid from 'uuid';
import { getOrUndefined } from '../../common/utils/objectUtils';
import { ICategory } from './category';
import { IProject } from './project';

export interface ITransaction {
    _id: string,
    readonly id?: string,
    date: Date,
    amount: number,
    accountNumber: string,
    transactionType: string,
    transactionDetails: string,
    balance: number,
    categoryId: string,
    readonly category: ICategory,
    importCategory: string,
    merchantName: string,
    potentialDuplicateOfTransactionId: string | undefined
    potentialDuplicateOfTransaction: Document<string> & ITransaction
    duplicates: {
        date: Date,
        amount: Number,
        accountNumber: string,
        transactionType: string,
        transactionDetails: string,
        balance: number,
        category: string,
        merchantName: string,
    }[],
    highlight: number,
    ignore: boolean,
    projectId: string,
    readonly project: IProject,
}

const schema = new Schema<ITransaction>({
    _id: { type: String, default: uuid.v4 },
    date: Date,
    amount: Number,
    accountNumber: String,
    transactionType: String,
    transactionDetails: String,
    balance: Number,
    categoryId: String,
    importCategory: String,
    merchantName: String,
    potentialDuplicateOfTransactionId: String,
    duplicates: [new Schema({
        date: Date,
        amount: Number,
        accountNumber: String,
        transactionType: String,
        transactionDetails: String,
        balance: Number,
        category: String,
        merchantName: String,
    })], //the details of manually confirmed duplicate transactions 
    highlight: Number,
    ignore: Boolean,
    projectId: String
}, { timestamps: true, optimisticConcurrency: true });

//joins
schema.virtual('category', { ref: 'Category', localField: 'categoryId', foreignField: '_id', justOne: true, get: getOrUndefined })
schema.virtual('potentialDuplicateOfTransaction', { ref: 'Transaction', localField: 'potentialDuplicateOfTransactionId', foreignField: '_id', justOne: true, get: getOrUndefined })
schema.virtual('project', { ref: 'Project', localField: 'projectId', foreignField: '_id', justOne: true, get: getOrUndefined })

export const Transaction = model<ITransaction>('Transaction', schema);

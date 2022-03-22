import { model, Schema } from 'mongoose';
import * as uuid from 'uuid';
import { getOrUndefined } from '../../common/utils/objectUtils';
import { ICategory } from './category';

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
    merchantName: string,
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
    merchantName: String,
}, { timestamps: true, optimisticConcurrency: true });

//joins
schema.virtual('category', { ref: 'Category', localField: 'categoryId', foreignField: '_id', justOne: true, get: getOrUndefined })

export const Transaction = model<ITransaction>('Transaction', schema);

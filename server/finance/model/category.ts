import { Schema, model } from 'mongoose';
import * as uuid from 'uuid';

export interface ICategory {
    _id: string,
    name: string
}

const schema = new Schema<ICategory>({
    _id: { type: String, default: uuid.v4 },
    name: { type: String, required: true },
}, { timestamps: true, optimisticConcurrency: true });

export const Category = model<ICategory>('Category', schema);


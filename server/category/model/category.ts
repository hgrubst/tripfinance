import { Schema, model } from 'mongoose'
import * as uuid from 'uuid'

interface Category {
    _id: string,
    name: string
}

const schema = new Schema<Category>({
    _id: { type: String, default: uuid.v4 },
    name: { type: String, required: true },
});

export const Category = model<Category>('Category', schema);

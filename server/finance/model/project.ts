import { Schema, model } from 'mongoose';
import * as uuid from 'uuid';

export interface IProject {
    _id: string,
    name: string
}

const schema = new Schema<IProject>({
    _id: { type: String, default: uuid.v4 },
    name: { type: String, required: true },
}, { timestamps: true, optimisticConcurrency: true });

export const Project = model<IProject>('Project', schema);


import { Request, ResponseToolkit } from "@hapi/hapi";
import { Transaction } from "../model/transaction";

export async function list(request: Request, h: ResponseToolkit) {
    const transactions = await Transaction.find({});

    return transactions.map(c => c.toObject())
}

import { Request, ResponseToolkit } from "@hapi/hapi";
import { assert } from "console";
import { getLogger } from "log4js";
import { Category } from "../model/category";
import { Transaction } from "../model/transaction";

const log = getLogger("category.finance.transactionHandlers")

export async function list(request: Request, h: ResponseToolkit) {

    log.debug("Transaction list : ", request.query)

    const q = Transaction.find({})
    if (request.query.potentialDups === true) {
        q.where("potentialDuplicateOfTransactionId").exists(true)
    }

    q.populate(["potentialDuplicateOfTransaction", "category"])

    const transactions = await q.sort({ date: -1 }).exec();

    return transactions.map(c => c.toObject())
}

export async function updateCategory(request: Request, h: ResponseToolkit) {
    const transaction = await Transaction.findById(request.params.id).orFail();

    const req = request.payload as { categoryId: string }
    const category = await Category.findById(req.categoryId).orFail();

    transaction.categoryId = req.categoryId
    await transaction.save();

    return transaction.toObject()
}

export async function deleteConfirmedDup(request: Request, h: ResponseToolkit) {
    const duplicateTransaction = await Transaction.findById(request.params.id).orFail();
    assert(duplicateTransaction.potentialDuplicateOfTransactionId, "Transaction must be a potential duplicate of another transaction")

    const originalTransaction = await Transaction.findById(duplicateTransaction.potentialDuplicateOfTransactionId).orFail();
    originalTransaction.duplicates.push({
        date: duplicateTransaction.date,
        amount: duplicateTransaction.amount,
        accountNumber: duplicateTransaction.accountNumber,
        transactionType: duplicateTransaction.transactionType,
        transactionDetails: duplicateTransaction.transactionDetails,
        balance: duplicateTransaction.balance,
        category: duplicateTransaction.importCategory,
        merchantName: duplicateTransaction.merchantName,
    })

    await Promise.all([originalTransaction.save(), duplicateTransaction.delete()])

    return duplicateTransaction

}

export async function markConfirmedNotDup(request: Request, h: ResponseToolkit) {
    const transaction = await Transaction.findById(request.params.id).orFail();
    assert(transaction.potentialDuplicateOfTransactionId, "Transaction must be a potential duplicate of another transaction")

    transaction.potentialDuplicateOfTransactionId = undefined
    await transaction.save()

    return transaction
}
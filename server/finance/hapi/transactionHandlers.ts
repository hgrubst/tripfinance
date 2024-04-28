import { Request, ResponseToolkit } from "@hapi/hapi";
import { assert } from "console";
import { getLogger } from "log4js";
import { Category } from "../model/category";
import { Transaction } from "../model/transaction";
import * as _ from "lodash"

const log = getLogger("category.finance.transactionHandlers")

export async function search(request: Request, h: ResponseToolkit) {

    log.debug("Transaction list : ", request.query)

    const q = Transaction.find({})
    if (request.query.potentialDups === true) {
        q.where("potentialDuplicateOfTransactionId").exists(true)
    }
    if (_.isBoolean(request.query.uncategorised)) {
        q.where("categoryId").exists(!request.query.uncategorised)
    }
    if (request.query.projectId) {
        q.where("projectId").equals(request.query.projectId)
    }
    if (request.query.categoryId) {
        q.where("categoryId").equals(request.query.categoryId)
    }
    if (_.isBoolean(request.query.ignore)) {
        if (request.query.ignore) {
            q.where("ignore").equals(true)
        } else {
            q.or([{ ignore: false }, { ignore: { $exists: false } }])
        }
    }
    if (request.query.highlight === true) {
        q.where("highlight").gt(0)
    }

    q.populate(["potentialDuplicateOfTransaction", "category"])

    log.debug("search 0")
    const transactions = await q.sort({ date: -1 }).exec();
    
    log.debug("search 1", transactions)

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

    return duplicateTransaction.toObject()

}

export async function markConfirmedNotDup(request: Request, h: ResponseToolkit) {
    const transaction = await Transaction.findById(request.params.id).orFail();
    assert(transaction.potentialDuplicateOfTransactionId, "Transaction must be a potential duplicate of another transaction")

    transaction.potentialDuplicateOfTransactionId = undefined
    await transaction.save()

    return transaction.toObject()
}

export async function highlight(request: Request, h: ResponseToolkit) {
    const transaction = await Transaction.findById(request.params.id).orFail();

    const level = request.params.level as number
    transaction.highlight = level
    await transaction.save()

    return transaction.toObject()
}
export async function ignore(request: Request, h: ResponseToolkit) {
    return markTransactionIgnore(request.params.id, true)
}
export async function unIgnore(request: Request, h: ResponseToolkit) {
    return markTransactionIgnore(request.params.id, false)
}

async function markTransactionIgnore(id: string, ignore: boolean) {
    const transaction = await Transaction.findById(id).orFail();

    transaction.ignore = ignore
    await transaction.save()
    return transaction.toObject()
}
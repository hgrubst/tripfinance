import * as Boom from "@hapi/boom";
import { Request, ResponseToolkit } from "@hapi/hapi";
import { getLogger } from 'log4js';
import moment from 'moment';
import { Document } from 'mongoose';
import * as Papa from "papaparse";
import { ITransaction, Transaction } from "../model/transaction";
import { FileTransaction, TransactionImport, TransactionImportStatus } from "../model/transactionImport";

const log = getLogger("category.finance.transactionImportHandlers")

export async function list(request: Request, h: ResponseToolkit) {
    const transactionImports = await TransactionImport.find({}).sort({ importedOn: -1 });

    return transactionImports.map(c => c.toObject())
}


type ParsedTransaction = {
    date: string,
    amount: string,
    accountNumber: string,
    transactionType: string,
    transactionDetails: string,
    balance: string,
    category: string,
    merchantName: string,
}
const requiredFields: (keyof ParsedTransaction)[] = ["date",
    "amount",
    "accountNumber",
    "transactionType",
    "transactionDetails",
    "balance",
    "category"]

export async function importTransactions(request: Request, h: ResponseToolkit) {

    log.debug("importTransactions : entering")

    const fileAsString = request.payload.toString()

    log.debug("importTransactions : 1", fileAsString.length)

    const parsedTransactions = Papa.parse<ParsedTransaction>(fileAsString, {
        // dynamicTyping: true, //safer to do our own type transformation
        header: true, //Causes parse errors with missing fields so doing without header mode
        transformHeader: function (header: string, index: number) {
            const adjustedHeader = header.toLowerCase().trim().replaceAll(" ", "")
            switch (adjustedHeader) {
                case "transactiontype": return "transactionType"
                case "transactiondetails": return "transactionDetails"
                case "merchantname": return "merchantName"
                case "accountnumber": return "accountNumber"
                default: return adjustedHeader
            }
        }
    });

    const transactionImport = new TransactionImport({
        importedOn: new Date()
    })

    if (parsedTransactions.errors && parsedTransactions.errors.length > 0) {
        log.warn("Errors parsing csv file : ", parsedTransactions.errors)

        //validate lines
        if (parsedTransactions.data.some(t => requiredFields.some(rf => !t[rf]))) {
            throw Boom.badRequest("Lines must be date,amount,accountNumber,empty,transactionType,transactionDetails,balance,category,merchantName(optional)")
        }

        transactionImport.parseErrors = parsedTransactions.errors

    } else {
        log.debug(`Parsed successfully ${parsedTransactions.data.length} lines`, parsedTransactions.data[0])
    }

    const transactionsToSave: (Document<string> & ITransaction)[] = [];

    for (const parsedTransaction of parsedTransactions.data) {
        log.debug("Processing line", parsedTransaction)

        const date = (moment as any)(parsedTransaction.date, "DD MMM YY");
        const amount = Number.parseFloat(parsedTransaction.amount);
        const accountNumber = parsedTransaction.accountNumber;
        const transactionType = parsedTransaction.transactionType;
        const transactionDetails = parsedTransaction.transactionDetails;
        const balance = Number.parseFloat(parsedTransaction.balance);
        const category = parsedTransaction.category;
        const merchantName = parsedTransaction.merchantName;

        //check for duplicate
        const existingTransaction = await Transaction.findOne({
            date,
            amount,
            accountNumber,
            transactionType,
            transactionDetails,
            balance,
            category,
            merchantName,
        })

        const fileTransaction: FileTransaction = {
            date,
            amount,
            accountNumber,
            transactionType,
            transactionDetails,
            balance,
            category,
            merchantName,
            status: existingTransaction ? TransactionImportStatus.DUP : TransactionImportStatus.IMPORTED,
            transactionId: undefined
        }

        if (!existingTransaction) {
            //create a transaction
            const transaction = new Transaction({
                date,
                amount,
                accountNumber,
                transactionType,
                transactionDetails,
                balance,
                category: undefined,
                merchantName,
            })
            transactionsToSave.push(transaction);

            fileTransaction.transactionId = transaction._id
        }

        //push only once all props are set
        transactionImport.fileTransactions.push(fileTransaction)


    }

    //save import and transactions
    await transactionImport.save();

    await Promise.all(transactionsToSave.map(t => t.save()))


    return transactionImport.toObject()
}

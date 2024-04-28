import * as Boom from "@hapi/boom";
import { Request, ResponseToolkit } from "@hapi/hapi";
import { getLogger } from 'log4js';
import moment from 'moment';
import { Document } from 'mongoose';
import * as Papa from "papaparse";
import { ITransaction, Transaction } from "../model/transaction";
import { FileTransaction, TransactionImport, TransactionImportStatus } from "../model/transactionImport";

const log = getLogger("category.finance.transactionImportHandlers")

export async function search(request: Request, h: ResponseToolkit) {
    log.debug("search 0", request.query)
    const transactionImports = await TransactionImport.find({
        projectId: request.query.projectId
    }).sort({ importedOn: -1 });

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
    const payload = request.payload as TransactionImportRequest;

    const projectId = payload.projectId;
    const fileAsString = payload.file.toString()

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
        projectId,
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
        //caution, between exports it looks like merchant, balance could change so we dont include them in the dup search
        //because of this we could potentially catch transactions that look the same but are legitimitely different.
        //we check merchangt and balance after the dup search. if they are similar it is marked as dup. if not still import the 
        //transaction and mark it as potential dup
        const existingTransaction = await Transaction.findOne({
            date,
            amount,
            accountNumber,
            transactionType,
            transactionDetails,
        })

        let confirmedDuplicate = false
        if (existingTransaction) {
            if ((existingTransaction.merchantName === merchantName && existingTransaction.balance === balance) ||
                existingTransaction.duplicates?.some(dup =>
                    moment(dup.date).isSame(date) &&
                    dup.amount === amount &&
                    dup.accountNumber === accountNumber &&
                    dup.transactionType === transactionType &&
                    dup.transactionDetails === transactionDetails &&
                    dup.balance === balance &&
                    dup.category === category &&
                    dup.merchantName === merchantName
                )) {
                confirmedDuplicate = true
            }
        }

        const fileTransaction: FileTransaction = {
            date,
            amount,
            accountNumber,
            transactionType,
            transactionDetails,
            balance,
            category,
            merchantName,
            status: confirmedDuplicate ? TransactionImportStatus.DUP : (existingTransaction ? TransactionImportStatus.IMPORTED_POTENTIAL_DUP : TransactionImportStatus.IMPORTED),
            transactionId: undefined
        }

        if (!confirmedDuplicate) {
            //create a transaction
            const transaction = new Transaction({
                projectId,
                date,
                amount,
                accountNumber,
                transactionType,
                transactionDetails,
                balance,
                categoryId: undefined,
                importCategory: category,
                merchantName,
            })

            if (existingTransaction) {
                transaction.potentialDuplicateOfTransactionId = existingTransaction.id
            }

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

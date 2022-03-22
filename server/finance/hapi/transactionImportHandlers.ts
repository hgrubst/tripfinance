import * as Boom from "@hapi/boom";
import { Request, ResponseToolkit } from "@hapi/hapi";
import { getLogger } from 'log4js';
import moment from 'moment';
import { Document } from 'mongoose';
import * as Papa from "papaparse";
import { ITransaction, Transaction } from "../model/transaction";
import { FileTransaction, TransactionImport, TransactionImportStatus } from "../model/transactionImport";

const log = getLogger("category.finance.transactionImportHandlers")

export async function importTransactions1(request: Request, h: ResponseToolkit) {

    log.debug("importTransactions : entering")

    const fileAsString = request.payload.toString()

    log.debug("importTransactions : 1", fileAsString)

    //todo : parse as csv and import transactions
    // {
    //     date: Date,
    //     amount: number,
    //     accountNumber: string,
    //     empty 
    //     transactionType: string,
    //     transactionDetails: string,
    //     balance: number,
    //     category: string,
    //     merchantName: string,
    // }
    const parsedTransactions = Papa.parse<string[]>(fileAsString, {
        // dynamicTyping: true, //safer to do our own type transformation
        // header: true, //Causes parse errors with missing fields so doing without header mode
    });

    log.debug("importTransactions : 2")


    if (parsedTransactions.errors && parsedTransactions.errors.length > 0) {
        log.error("Error parsing csv file : ", parsedTransactions.errors)
        throw Boom.badRequest("Error parsing csv file : ", parsedTransactions.errors)
    } else {
        log.debug(`Parsed successfully ${parsedTransactions.data.length} lines`, parsedTransactions.data[0])
    }

    const transactionImport = new TransactionImport({
        importedOn: new Date()
    })

    const transactionsToSave: (Document<string> & ITransaction)[] = [];


    for (const parsedTransaction of parsedTransactions.data) {

        if (parsedTransaction.indexOf("Date") !== -1) {
            //skip first line
            continue;
        }

        if (parsedTransaction.length != 9) {
            return Boom.badRequest("Expected each line to be 9 fields :  date,amount,accountNumber,empty,transactionType,transactionDetails,balance,category,merchantName")
        }

        log.debug("Processing line", parsedTransaction)

        const date = (moment as any)(parsedTransaction[0], "DD MMM YY");
        const amount = Number.parseFloat(parsedTransaction[1]);
        const accountNumber = parsedTransaction[2];
        const transactionType = parsedTransaction[4];
        const transactionDetails = parsedTransaction[5];
        const balance = Number.parseFloat(parsedTransaction[6]);
        const category = parsedTransaction[7];
        const merchantName = parsedTransaction[8];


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
            status: TransactionImportStatus.IMPORTED,
            transactionId: undefined
        }
        transactionImport.fileTransactions.push(fileTransaction)

        if (existingTransaction) {
            fileTransaction.status = TransactionImportStatus.DUP
        } else {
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

    }

    //save import and transactions
    await transactionImport.save();

    await Promise.all(transactionsToSave.map(t => t.save()))


    return transactionImport.toObject()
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
            status: TransactionImportStatus.IMPORTED,
            transactionId: undefined
        }
        transactionImport.fileTransactions.push(fileTransaction)

        if (existingTransaction) {
            fileTransaction.status = TransactionImportStatus.DUP
        } else {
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

    }

    //save import and transactions
    await transactionImport.save();

    await Promise.all(transactionsToSave.map(t => t.save()))


    return new TransactionImport({}).toObject()
}

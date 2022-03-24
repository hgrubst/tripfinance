import { Server } from "@hapi/hapi";
import * as Joi from 'joi';
import { getLogger } from "log4js";
import * as categoryHandlers from './categoryHandlers';
import * as transactionHandlers from './transactionHandlers';
import * as transactionImportHandlers from './transactionImportHandlers';

const log = getLogger("category.finance.financePlugin")

export const financePlugin = {
    name: 'finance',
    version: '1.0.0',
    register: async function (server: Server, options: any) {

        server.route({
            path: "/api/finance/category",
            method: "GET",
            handler: categoryHandlers.list
        })

        server.route({
            path: "/api/finance/category",
            method: "POST",
            handler: categoryHandlers.create,
            options: {
                validate: {
                    payload: Joi.object({
                        name: Joi.string().required()
                    })
                }
            }
        })
        server.route({
            path: "/api/finance/category/{id}",
            method: "PUT",
            handler: categoryHandlers.update,
            options: {
                validate: {
                    params: Joi.object({
                        id: Joi.string().uuid()
                    }),
                    payload: Joi.object({
                        name: Joi.string().required()
                    })
                }
            }
        })

        server.route({
            path: "/api/finance/transaction",
            method: "GET",
            handler: transactionHandlers.list,
            options: {
                validate: {
                    query: Joi.object({
                        potentialDups: Joi.boolean()
                    })
                }
            }
        })

        server.route({
            path: "/api/finance/transaction/{id}/category",
            method: "PUT",
            handler: transactionHandlers.updateCategory,
            options: {
                validate: {
                    params: Joi.object({
                        id: Joi.string().uuid()
                    }),
                    payload: Joi.object({
                        categoryId: Joi.string().uuid()
                    })
                }
            }
        })

        server.route({
            path: "/api/finance/transaction/{id}/deleteConfirmedDup",
            method: "DELETE",
            handler: transactionHandlers.deleteConfirmedDup,
            options: {
                validate: {
                    params: Joi.object({
                        id: Joi.string().uuid()
                    })
                }
            }
        })

        server.route({
            path: "/api/finance/transaction/{id}/markConfirmedNotDup",
            method: "PUT",
            handler: transactionHandlers.markConfirmedNotDup,
            options: {
                validate: {
                    params: Joi.object({
                        id: Joi.string().uuid()
                    })
                }
            }
        })



        server.route({
            path: "/api/finance/transactionImport",
            method: "GET",
            handler: transactionImportHandlers.list
        })


        server.route({
            path: "/api/finance/transactionImport",
            method: "POST",
            handler: transactionImportHandlers.importTransactions,
            options: {
                response: {
                    failAction: async function (request, h, err) {
                        log.error("Fail Action Error Handling : ", err)
                        throw err;
                    }
                }
            }
        })

    }
};

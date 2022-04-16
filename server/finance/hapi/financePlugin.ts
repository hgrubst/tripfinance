import { Request, ResponseToolkit, Server } from "@hapi/hapi";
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
            handler: transactionHandlers.search,
            options: {
                validate: {
                    query: Joi.object({
                        potentialDups: Joi.boolean(),
                        uncategorised: Joi.boolean(),
                        categoryId: Joi.string().uuid(),
                    })
                },
                response: {
                    failAction: failAction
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
            path: "/api/finance/transaction/{id}/highlight/{level}",
            method: "PUT",
            handler: transactionHandlers.highlight,
            options: {
                validate: {
                    params: Joi.object({
                        id: Joi.string().uuid(),
                        level: Joi.number().max(5)
                    })
                }
            }
        })
        server.route({
            path: "/api/finance/transaction/{id}/ignore",
            method: "PUT",
            handler: transactionHandlers.ignore,
            options: {
                validate: {
                    params: Joi.object({
                        id: Joi.string().uuid()
                    })
                }
            }
        })
        server.route({
            path: "/api/finance/transaction/{id}/unignore",
            method: "PUT",
            handler: transactionHandlers.unIgnore,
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
                    failAction: failAction
                }
            }
        })

    }
};

async function failAction(request: Request, h: ResponseToolkit, err: Error | undefined) {
    log.error("Fail Action Error Handling : ", err)
    throw err;
}
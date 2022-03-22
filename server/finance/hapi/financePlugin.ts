import { Server } from "@hapi/hapi";
import * as Joi from 'joi';
import * as categoryHandlers from './categoryHandlers';
import * as transactionHandlers from './transactionHandlers';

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
                    payload: Joi.object({
                        name: Joi.string().required()
                    })
                }
            }
        })

        server.route({
            path: "/api/finance/transaction",
            method: "GET",
            handler: transactionHandlers.list
        })

    }
};

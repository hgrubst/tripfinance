import { Server } from "@hapi/hapi";
import * as categoryHandlers from './handlers';
import * as Joi from 'joi'

export const categoryPlugin = {
    name: 'category',
    version: '1.0.0',
    register: async function (server: Server, options: any) {

        server.route({
            path: "/api/category",
            method: "GET",
            handler: categoryHandlers.list
        })

        server.route({
            path: "/api/category",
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
            path: "/api/category/{id}",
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
    }
};

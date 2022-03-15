import { Server } from "@hapi/hapi";
import * as categoryHandlers from './handlers';

export const categoryPlugin = {
    name: 'category',
    version: '1.0.0',
    register: async function (server: Server, options : any) {

        server.route({
            path: "/category/list",
            method: "GET",
            handler: categoryHandlers.list
        })
    }
};

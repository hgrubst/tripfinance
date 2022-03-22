import * as Hapi from "@hapi/hapi";
import { getLogger } from "log4js";
import { financePlugin } from "./finance/hapi/financePlugin";
import { initLog4js } from "./common/log/log4js";
import { initMongoose } from "./common/mongoose/mongoose";


const log = getLogger('server')


const init = async () => {

    initLog4js();

    await initMongoose();

    const server = Hapi.server({
        port: 3000,
        host: 'localhost'
    });

    await server.register({ plugin: financePlugin })


    await server.start();
    log.info('Server running on %s', server.info.uri);
};


init();

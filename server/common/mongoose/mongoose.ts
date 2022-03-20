import { getLogger } from 'log4js';
import { pluralize, connect, set, ConnectOptions } from 'mongoose';
import * as _ from 'lodash';

const log = getLogger("category.mongoose")


const uri = 'mongodb://localhost:27017/tripFinance'
const debug = true
const mongooseOptions: ConnectOptions = {
    autoIndex: true,
}
set('toObject', {
    getters: true //always include virtuals,
})


//do not pluralize collection names, but still keep them lowercased
pluralize((modelName) => modelName.toLocaleLowerCase());
if (debug) {
    set('debug', true)
}

export async function initMongoose() {
    //we use initMongoose for rethink to mongodb migration script which does not rely on the log4js sanitized output so explicitely removing pass here
    log.debug('Connecting to mongodb...', uri, _.omit(mongooseOptions, 'pass'), `Debug : ${!!debug}`);

    let d = await connect(uri, mongooseOptions);

    log.debug('Successfully connected to mongodb');

    // const db = connection;

    d.connection.on('error', error => {
        log.error('Mongoose connection error:', error)
    });
}
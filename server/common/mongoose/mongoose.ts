import { getLogger } from 'log4js';
import { connect } from 'mongoose';

const log = getLogger("category.mongoose")

export async function initDb() {

    const url = 'mongodb://localhost:27017/tripFinance'

    await connect(url);

    log.info("Successfully connected to db", url)
}
import * as log4js from "log4js";

export function initLog4js() {
    log4js.configure({
        appenders: { out: { type: 'stdout' }, },
        categories: {
            default: {
                appenders: ["out"], level: "debug"
            }
        }
    })
}
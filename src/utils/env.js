"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRequiredEnvValue = getRequiredEnvValue;
var guards_1 = require("./guards");
function getRequiredEnvValue(value, name) {
    if (!(0, guards_1.isNonEmptyString)(value)) {
        throw new Error("Missing required environment variable: ".concat(name));
    }
    return value;
}

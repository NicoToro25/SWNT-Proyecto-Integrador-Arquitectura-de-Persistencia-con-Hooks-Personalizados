"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = exports.AppErrorCode = void 0;
exports.getErrorMessage = getErrorMessage;
var guards_1 = require("./guards");
var AppErrorCode;
(function (AppErrorCode) {
    AppErrorCode["UNKNOWN"] = "UNKNOWN";
    AppErrorCode["VALIDATION"] = "VALIDATION";
    AppErrorCode["AUTH"] = "AUTH";
    AppErrorCode["PERMISSION"] = "PERMISSION";
    AppErrorCode["NOT_FOUND"] = "NOT_FOUND";
    AppErrorCode["NETWORK"] = "NETWORK";
    AppErrorCode["SUPABASE"] = "SUPABASE";
})(AppErrorCode || (exports.AppErrorCode = AppErrorCode = {}));
var AppError = /** @class */ (function (_super) {
    __extends(AppError, _super);
    function AppError(message, code, details) {
        if (code === void 0) { code = AppErrorCode.UNKNOWN; }
        var _this = _super.call(this, message) || this;
        _this.name = 'AppError';
        _this.code = code;
        _this.details = details;
        return _this;
    }
    return AppError;
}(Error));
exports.AppError = AppError;
function getErrorMessage(error) {
    if (error instanceof AppError) {
        return error.message;
    }
    if (error instanceof Error) {
        return error.message;
    }
    if (typeof error === 'string') {
        return error;
    }
    if ((0, guards_1.isRecord)(error) && typeof error.message === 'string') {
        return error.message;
    }
    return 'Unexpected error';
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useDebounce = useDebounce;
var react_1 = require("react");
function useDebounce(value, delay) {
    if (delay === void 0) { delay = 300; }
    var _a = (0, react_1.useState)(value), debouncedValue = _a[0], setDebouncedValue = _a[1];
    (0, react_1.useEffect)(function () {
        var timeoutId = window.setTimeout(function () {
            setDebouncedValue(value);
        }, delay);
        return function () {
            window.clearTimeout(timeoutId);
        };
    }, [delay, value]);
    return debouncedValue;
}

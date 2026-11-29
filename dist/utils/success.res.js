"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.successRes = void 0;
const successRes = (handler) => {
    return async (req, res, next) => {
        const { data = {}, msg = "Done", status = 200 } = await handler(req, res, next);
        return res.status(status).json({
            data,
            msg,
            status,
            timestamp: new Date(Date.now())
        });
    };
};
exports.successRes = successRes;

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnAuthorizedException = exports.BadRequestException = exports.NotFoundException = exports.AppError = void 0;
class AppError extends Error {
    statusCode;
    constructor(msg, statusCode = 500) {
        super(msg);
        this.statusCode = statusCode;
    }
}
exports.AppError = AppError;
class NotFoundException extends AppError {
    constructor(msg = "not found") {
        super(msg, 404);
    }
}
exports.NotFoundException = NotFoundException;
class BadRequestException extends AppError {
    constructor(msg = "bad request") {
        super(msg, 400);
    }
}
exports.BadRequestException = BadRequestException;
class UnAuthorizedException extends AppError {
    constructor(msg = "UnAuthorized") {
        super(msg, 401);
    }
}
exports.UnAuthorizedException = UnAuthorizedException;

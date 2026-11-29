export interface IError extends Error {
    statusCode : number
}

export class AppError extends Error{
    constructor(msg : string , public statusCode : number = 500){
        super(msg)
    }
}

export class NotFoundException extends AppError {
    constructor(msg : string = "not found"){
        super (msg , 404)
    }
}

export class BadRequestException extends AppError {
    constructor(msg : string = "bad request"){
        super (msg , 400)
    }
}

export class UnAuthorizedException extends AppError {
    constructor(msg : string = "UnAuthorized"){
        super (msg , 401)
    }
}
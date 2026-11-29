import type { Request } from "express";
import type { HUser } from "../../modules/user/user.types.js";
export interface IRequest extends Request {
    jti?: string
    user?: HUser
}
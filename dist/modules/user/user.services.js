"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userServices = void 0;
const user_model_1 = require("../../DB/models/user.model");
const sendEmail_1 = require("../../utils/email/sendEmail");
const emailTemplate_1 = require("../../utils/email/emailTemplate");
const hach_1 = require("../../utils/security/hach");
const redis_services_1 = require("../../utils/redis.services");
const redis_connection_1 = require("../../DB/redis.connection");
const createOtp_1 = require("../../utils/email/createOtp");
const error_handel_1 = require("../../utils/security/error.handel");
const user_repo_1 = require("../../DB/repo/user.repo");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const hach_2 = require("../../utils/security/hach");
const user_types_1 = require("./user.types");
const nanoid_1 = require("nanoid");
const config_1 = require("../../config/config");
const redis_services_2 = require("../../utils/redis.services");
class UserService {
    name = "ahmed";
    userRepo = new user_repo_1.UserRepo();
    constructor() { }
    async signupServices(data) {
        const isExist = await user_model_1.userModel.findOne({
            $or: [
                { email: data.email },
                { userName: data.userName }
            ]
        });
        if (isExist) {
            throw new error_handel_1.BadRequestException(`${isExist.email == data.email ? "eamil" : "username"} already exist`);
        }
        const otp = (0, createOtp_1.random)(6);
        (0, sendEmail_1.sendEmail)({
            to: data.email,
            subject: "confirm email",
            html: (0, emailTemplate_1.emailTemplate)({ otp, subject: "confirm email" })
        });
        const user = await user_model_1.userModel.create({
            fullname: data.fullname,
            email: data.email,
            password: await (0, hach_1.createHash)(data.password),
            gender: data.gender,
            phone: data.phone,
            bio: data.bio,
            age: data.age,
            userName: data.userName,
        });
        const redisKey = (0, redis_services_1.confirmEmailKey)(user._id);
        await redis_connection_1.redisClient.set(redisKey, await (0, hach_1.createHash)(otp), {
            expiration: {
                type: "EX",
                value: 5 * 60
            }
        });
        await redis_connection_1.redisClient.set((0, redis_services_1.resendOtpKey)(user._id), 0, {
            expiration: {
                type: "EX",
                value: 60
            }
        });
        await redis_connection_1.redisClient.incr((0, redis_services_1.attemptsKey)(user._id));
        return {
            data: {
                user
            }
        };
    }
    async loginService({ identifier, password }) {
        const user = await this.userRepo.findOne({
            $or: [
                { email: identifier },
                { userName: identifier }
            ]
        });
        console.log(1);
        if (!user) {
            throw new error_handel_1.BadRequestException("invalid credentials");
        }
        // if (!user.confirmedAt) {
        //     errorRes({ msg: "confirm email first", statusCode: 403 });
        // }
        // const blockKey = loginBlockKey(user._id);
        // const attemptsKeyRedis = loginAttemptsKey(user._id);
        // const blocked = await redisClient.get(blockKey);
        // if (blocked) {
        //     const ttl = await redisClient.ttl(blockKey);
        //     errorRes({
        //         msg: `account temporarily blocked, try again after ${Math.max(ttl, 0)} seconds`,
        //         statusCode: 403
        //     });
        // }
        // if (
        //     typeof password !== "string" ||
        //     typeof user.password !== "string"
        // ) {
        //    errorRes({
        //     msg: "invalid credentials",
        //     statusCode: 400
        // })
        // }
        if (user.provider > user_types_1.ProviderEnum.system || !user.password) {
            throw new error_handel_1.BadRequestException("use your provider");
        }
        const isPasswordMatch = await (0, hach_2.compareHash)(password, user.password);
        if (!isPasswordMatch) {
            throw new error_handel_1.BadRequestException("invalid credentials");
            // const attempts = await redisClient.incr(attemptsKeyRedis)
            //     if(attempts === 1){
            //         await redisClient.expire(attemptsKeyRedis,5*60)
            //     }
            //     if(attempts >= 5){
            //         await redisClient.set(blockKey , "1",{
            //             expiration :{
            //                 type : "EX",
            //                 value : 5*60,
            //             }
            //         })
            //         errorRes({
            //             msg : "too many failed attempts, try again after 5 minutes",
            //             statusCode : 403
            //         })
            //     }
            //      errorRes({
            //         msg : "invalid credentials",
            //         statusCode : 400
            //     })
            // }
            // await redisClient.del(attemptsKeyRedis);
            // if (user.twoStepVerification) {
            //     const otp = String(random(6));
            //     user.loginOtp = {
            //         code: await createHash(otp),
            //         expireIn: new Date(Date.now() + 5 * 60 * 1000)
            //     };
            //     await user.save();
            //     await sendEmail({
            //         to: user.email,
            //         subject: "Login verification code",
            //         html: emailTemplate({
            //             otp,
            //             subject: "Login verification code"
            //         })
            //     });
            //     return {
            //         data: {
            //             requiresTwoStepVerification: true,
            //             msg: "OTP sent to your email"
            //         }
            //     };
        }
        const jwtid = (0, nanoid_1.nanoid)();
        const accessToken = jsonwebtoken_1.default.sign({
            _id: user._id,
            email: user.email
        }, config_1.ACCESS_TOKEN_SECRET, {
            expiresIn: "30m",
            jwtid
        });
        const refreshToken = jsonwebtoken_1.default.sign({
            _id: user._id,
            email: user.email
        }, config_1.REFRESH_TOKEN_SECRET, {
            expiresIn: "7d",
            jwtid
        });
        await redis_connection_1.redisClient.set((0, redis_services_2.userSessionJwtIdKey)(user._id, jwtid), jwtid, {
            expiration: {
                type: "EX",
                value: 7 * 24 * 60 * 60
            }
        });
        return {
            data: {
                accessToken,
                refreshToken
            }
        };
    }
}
exports.userServices = new UserService();

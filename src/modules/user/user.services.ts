import { userModel } from "../../DB/models/user.model";
import type { signupData } from "./user.validation";
import { sendEmail } from "../../utils/email/sendEmail";
import { emailTemplate } from "../../utils/email/emailTemplate";
import { createHash } from "../../utils/security/hach";
import { attemptsKey, resendOtpKey , confirmEmailKey } from "../../utils/redis.services";
import { redisClient } from "../../DB/redis.connection";
import { random } from "../../utils/email/createOtp";
import {  BadRequestException } from "../../utils/security/error.handel";
import { UserRepo } from "../../DB/repo/user.repo";
import jwt from 'jsonwebtoken'
import { compareHash } from "../../utils/security/hach";
import { ProviderEnum } from "./user.types";
import { nanoid } from "nanoid";
import { ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET } from "../../config/config";
import { userSessionJwtIdKey } from "../../utils/redis.services";
import type { loginData } from "./user.validation";

class UserService{
    public name : string = "ahmed"
    private userRepo = new UserRepo()
    constructor(){ }


    async signupServices(data: signupData){
        const isExist = await userModel.findOne({
            $or : [
                {email :data.email},
                {userName: data.userName}
            ]
        })


        if(isExist){
            throw new BadRequestException(`${isExist.email == data.email?"eamil" : "username"} already exist`)
        }

        const otp = random(6)
        sendEmail({
            to: data.email,
            subject:"confirm email",
            html : emailTemplate({otp,subject:"confirm email"})
        })

        const user = await userModel.create({
            fullname: data.fullname,
            email: data.email,
            password : await createHash(data.password),
            gender: data.gender,
            phone : data.phone,
            bio: data.bio,
            age: data.age,
            userName: data.userName,        
        })

        const redisKey = confirmEmailKey(user._id)
        await redisClient.set(redisKey,await createHash(otp),{
            expiration : {
                type : "EX",
                value : 5 * 60
            }
        })

        await redisClient.set(resendOtpKey(user._id),0,{
            expiration : {
                type :"EX",
                value : 60
            }
        })
        await redisClient.incr(attemptsKey(user._id))
        return {
            data : {
                user
            }
        }
    }

    async loginService ({identifier,password}:loginData){
    
    const user = await this.userRepo.findOne({
        $or: [
            { email: identifier },
            { userName: identifier }
        ]
    });
console.log(1);

    if (!user) {
        throw new BadRequestException("invalid credentials");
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
   


    if(user.provider>ProviderEnum.system || !user.password){
        throw new BadRequestException("use your provider")
    }
    const isPasswordMatch = await compareHash(password, user.password)
    if(!isPasswordMatch){

        throw new BadRequestException("invalid credentials")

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

    const jwtid = nanoid();


    const accessToken =jwt.sign({
        _id : user._id,
        email :  user.email
        
    },ACCESS_TOKEN_SECRET,{
        expiresIn : "30m",
        jwtid 
    })

    const refreshToken = jwt.sign({
        _id : user._id,
        email : user.email
    },REFRESH_TOKEN_SECRET,{
        expiresIn :"7d",
        jwtid
    })
    await redisClient.set(userSessionJwtIdKey(user._id,jwtid),jwtid,{
        expiration: {
            type : "EX",
            value : 7*24*60*60
        }
    })
    return {
        data  :{
            accessToken,
            refreshToken
        }
    }

    
    }

    

}

export const userServices = new UserService()

import type { signupData } from "./user.validation";
import { sendEmail } from "../../utils/email/sendEmail";
import { emailTemplate } from "../../utils/email/emailTemplate";
import { createHash } from "../../utils/security/hach";
import {  resendOtpKey , confirmEmailKey,userSessionJwtIdKey,loginAttemptsKey,loginBlockKey, attemptsKey } from "../../utils/redis.services";
import { redisClient } from "../../DB/redis.connection";
import { random } from "../../utils/email/createOtp";
import {  BadRequestException,NotFoundException,UnAuthorizedException } from "../../utils/security/error.handel";
import { UserRepo } from "../../DB/repo/user.repo";
import jwt from 'jsonwebtoken'
import { compareHash } from "../../utils/security/hach";
import { ProviderEnum } from "./user.types";
import { nanoid } from "nanoid";
import { ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET } from "../../config/config";
import type { loginData } from "./user.validation";

class UserService{
    public name : string = "ahmed"
    private userRepo = new UserRepo()
    constructor(){ }


    async signupServices(data: signupData){
        const isExist = await this.userRepo.findOne({
            $or : [
                {email :data.email},
                {userName: data.userName}
            ]
        })


        if(isExist){
            throw new BadRequestException(`${isExist.email == data.email?"eamil" : "username"} already exist`)
        }
        const user = await this.userRepo.create({
            fullname: data.fullname,
            email: data.email,
            password : data.password,
            gender: data.gender,
            phone : data.phone,
            bio: data.bio,
            age: data.age,
            userName: data.userName,        
        })

        const otp = random(6)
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
        //await redisClient.incr(attemptsKey(user._id))
        
        await sendEmail({
            to: data.email,
            subject:"confirm email",
            html : emailTemplate({otp,subject:"confirm email"})
        })
        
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

        if (!user) {
            throw new BadRequestException("invalid credentials");
        }
        if(user.provider!==ProviderEnum.system || !user.password){
            throw new BadRequestException("use your provider")
        }

        if(!user.confirmedAt){
            throw new BadRequestException("confirm email first")
        }

        if(user.blockedAt){
            throw new UnAuthorizedException("account is blocked")
        }        

        const blockKey = loginBlockKey(user._id);
        const attemptsKeyRedis = loginAttemptsKey(user._id);

        const isBlocked = await redisClient.get(blockKey);

        if (isBlocked) {
            const ttl = await redisClient.ttl(blockKey);

           throw new UnAuthorizedException(`too many failed attempts, try again after ${Math.max(ttl,0)} seconds`)
        }

        const isPasswordMatch = await compareHash(password, user.password)
        
        if(!isPasswordMatch){

            //throw new BadRequestException("invalid credentials")

        const attempts = await redisClient.incr(attemptsKeyRedis)
            if(attempts === 1){
                await redisClient.expire(attemptsKeyRedis,5*60)
            }

            if(attempts >= 5){
                await redisClient.set(blockKey , "1",{
                    expiration :{
                        type : "EX",
                        value : 5*60,
                    }
                })
                await redisClient.del(attemptsKeyRedis)
                
                throw new UnAuthorizedException("too many failed attempts, try again after 5 minutes")
            }

             throw new BadRequestException("invalid credentials")
        }

        await redisClient.del(attemptsKeyRedis)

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

    async confirmDataService({email,otp}:{email :string,otp : string}){
        const user = await this.userRepo.findOne({email})
        if(!user){
            throw new NotFoundException("user not found")
        }
        if(user.confirmedAt){
            throw new BadRequestException("email already confirmed")
        }

        const redisKey = confirmEmailKey(user._id)
        const storedOtp = await redisClient.get(redisKey)
        if(!storedOtp){
            throw new BadRequestException("OTP expired or not found, request a new one")
        }
        const isOtpValid = await compareHash(otp,storedOtp)
        if(!isOtpValid){
            const attempts = await redisClient.incr(attemptsKey(user._id))
            if(attempts === 1){
                await redisClient.expire(
                    attemptsKey(user._id),
                    5*60
                )
            }
            if (attempts >= 5) {
                await redisClient.del(redisKey);
                await redisClient.del(attemptsKey(user._id));

                throw new BadRequestException(
                    "too many invalid OTP attempts, request a new one"
                );
            }
            throw new BadRequestException("invalid OTP")

        }
        user.confirmedAt = new Date()
        await user.save()
        await redisClient.del(redisKey);
        await redisClient.del(attemptsKey(user._id));
        await redisClient.del(resendOtpKey(user._id));
        return {
            data : {
                msg :"email confirmed successfully"
            }
        }
    }

    
}

export const userServices = new UserService()

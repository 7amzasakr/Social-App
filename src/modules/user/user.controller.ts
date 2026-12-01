import { Router } from "express";
import { userServices } from "./user.services";
import { successRes } from "../../utils/success.res";
import { auth } from "../../middlewares/auth.middlewares";
import { StorageTypeEnum, uploadFile } from "../../utils/multer/uploadFile";
import { BadRequestException, NotFoundException } from "../../utils/security/error.handel";

const router = Router();
export const routes = {
    base : "/users",
    signup : "/signup",//POST
    login : "/login", //POST
    profile : "/me", //GET,
    confirmEmail : "/confirm-email", //POST
    profileImage : "/profile-image", //PATCH
}
 
router.post(routes.signup,successRes(async(req,res)=>{
    const {body} = req
    const {data} = await userServices.signupServices(body)
    
    return { 
        data
    }
}))

router.post(routes.confirmEmail,successRes(async(req , res)=>{
    const {email, otp} = req.body 
    const {data} = await userServices.confirmDataService({
        email,
        otp
    })
    return {data}
}))

router.post(routes.login,successRes(
    async(req,res)=>{
        const {identifier,password} =  req.body
        const {data} = await userServices.loginService({identifier,password})
        return {
            data,

        }
    }
))

router.get(routes.profile,auth,successRes(async(req ,res)=>{
    const {user} = req 
    return {
        data :user as Object
    }
}))

router.patch(routes.profileImage, auth, uploadFile({storageType:StorageTypeEnum.MEMORY}).single("image"),successRes(
    async(req ,res)=>{
        if(!req.file){
            throw new BadRequestException("image is required")
        }
        const filePath = req.file.path 

        if(!req.user){
            throw new NotFoundException("user not found")
        }
        req.user.profileImage = filePath;
        await req.user.save()

        //const {data} = await userServices.updateProfileImageService(req.user as HUser,req.file.path)

        return {
            data: {
                
            }
        }
    }
))


export default router
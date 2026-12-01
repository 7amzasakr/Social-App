"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.routes = void 0;
const express_1 = require("express");
const user_services_1 = require("./user.services");
const success_res_1 = require("../../utils/success.res");
const auth_middlewares_1 = require("../../middlewares/auth.middlewares");
const uploadFile_1 = require("../../utils/multer/uploadFile");
const error_handel_1 = require("../../utils/security/error.handel");
const router = (0, express_1.Router)();
exports.routes = {
    base: "/users",
    signup: "/signup", //POST
    login: "/login", //POST
    profile: "/me", //GET,
    confirmEmail: "/confirm-email", //POST
    profileImage: "/profile-image", //PATCH
};
router.post(exports.routes.signup, (0, success_res_1.successRes)(async (req, res) => {
    const { body } = req;
    const { data } = await user_services_1.userServices.signupServices(body);
    return {
        data
    };
}));
router.post(exports.routes.confirmEmail, (0, success_res_1.successRes)(async (req, res) => {
    const { email, otp } = req.body;
    const { data } = await user_services_1.userServices.confirmDataService({
        email,
        otp
    });
    return { data };
}));
router.post(exports.routes.login, (0, success_res_1.successRes)(async (req, res) => {
    const { identifier, password } = req.body;
    const { data } = await user_services_1.userServices.loginService({ identifier, password });
    return {
        data,
    };
}));
router.get(exports.routes.profile, auth_middlewares_1.auth, (0, success_res_1.successRes)(async (req, res) => {
    const { user } = req;
    return {
        data: user
    };
}));
router.patch(exports.routes.profileImage, auth_middlewares_1.auth, (0, uploadFile_1.uploadFile)({ storageType: uploadFile_1.StorageTypeEnum.MEMORY }).single("image"), (0, success_res_1.successRes)(async (req, res) => {
    if (!req.file) {
        throw new error_handel_1.BadRequestException("image is required");
    }
    const filePath = req.file.path;
    if (!req.user) {
        throw new error_handel_1.NotFoundException("user not found");
    }
    req.user.profileImage = filePath;
    await req.user.save();
    //const {data} = await userServices.updateProfileImageService(req.user as HUser,req.file.path)
    return {
        data: {}
    };
}));
exports.default = router;

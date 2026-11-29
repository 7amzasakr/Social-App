"use strict";
// import { ObjectCannedACL, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
// import {REGION ,ACCESS_KEY_ID,SECRET_ACCESS_KEY,BUCKET_NAME ,APPLICATION_NAME}from "../../config"
// import { nanoid } from "nanoid"
// import { BadRequestException } from "../utils/security/error.handel"
// class S3Config {
//     private S3Client : S3Client 
Object.defineProperty(exports, "__esModule", { value: true });
//     constructor(){
//         this.S3Client = new S3Client({
//             region : REGION,
//             credentials : {
//                 accessKeyId : ACCESS_KEY_ID,
//                 secretAccessKey : SECRET_ACCESS_KEY
//             }
//         })
//     }
//     private Key(path: string){
//         return `${APPLICATION_NAME}/${nanoid(10)}-${path}`
//     }
//     async uploadFile(
//         {
//             Bucket = BUCKET_NAME,
//             path = "public",
//             file,
//             ACL = ObjectCannedACL.private
//         }: {
//             Bucket?:string,
//             path?: string,
//             file : Express.Multer.File,
//             ACL : ObjectCannedACL
//         }
//     ){
//         const command = new PutObjectCommand({
//             Bucket,
//             Key:this.Key(path),
//             ACL,
//             Body : file.buffer,
//             ContentType : file.mimetype
//         })
//         await this.S3Client.send(command)
//         if(!command.input.Key){
//             throw new BadRequestException("file interrupted")
//         }
//         return command.input.Key
//     }
// }
// export default new S3Client

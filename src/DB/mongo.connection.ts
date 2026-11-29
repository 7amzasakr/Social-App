import mongoose from "mongoose";
import { MONGO_URI } from "../config/config";



export const DBConnection = ()=>{
    return mongoose.connect(MONGO_URI).then(()=>{
        console.log("DB connected successfully");
        
    }).catch(err=>{
        console.log("DB connection faild => ",err);
        
    })
}
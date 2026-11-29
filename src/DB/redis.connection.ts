import { createClient } from "redis";
import { REDIS_URI } from "../config/config";

export const redisClient = createClient({
    url:REDIS_URI,
    database : 0
})


redisClient.on("error",(err)=>{
        console.log("redis connection failed",err)
}).on("connect",()=>{
    console.log("redis connection success");
    
})
.connect()
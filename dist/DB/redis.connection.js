"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisClient = void 0;
const redis_1 = require("redis");
const config_1 = require("../config/config");
exports.redisClient = (0, redis_1.createClient)({
    url: config_1.REDIS_URI,
    database: 0
});
exports.redisClient.on("error", (err) => {
    console.log("redis connection failed", err);
}).on("connect", () => {
    console.log("redis connection success");
})
    .connect();

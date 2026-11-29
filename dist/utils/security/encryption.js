"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.decryption = exports.encryption = void 0;
const node_crypto_1 = __importDefault(require("node:crypto"));
//import { errorRes } from "../error.handel.js"
const secreteKey = Buffer.from("lnlknknklniuhcrerealkofrsxcnclZX");
const encryption = (data) => {
    // const iv = crypto.randomBytes
    const iv = node_crypto_1.default.randomBytes(16);
    const cipher = node_crypto_1.default.createCipheriv("aes-256-cbc", secreteKey, iv);
    let cipherText = cipher.update(data, "utf8", "hex");
    cipherText += cipher.final("hex");
    return `${iv.toString("hex")}:${cipherText}`;
};
exports.encryption = encryption;
const decryption = (encryptedValue) => {
    const [iv, cipherText] = encryptedValue.split(":");
    if (!iv || !cipherText) {
        // errorRes({
        //     msg:"invalid encrypted value"
        // })
        throw new Error("nb");
    }
    const binaryIv = Buffer.from(iv, "hex");
    const deciphe = node_crypto_1.default.createDecipheriv("aes-256-cbc", secreteKey, binaryIv);
    let plaintext = deciphe.update(cipherText, "hex", "utf8");
    plaintext += deciphe.final("utf8");
    return plaintext;
};
exports.decryption = decryption;

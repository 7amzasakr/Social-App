"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.random = void 0;
const nanoid_1 = require("nanoid");
exports.random = (0, nanoid_1.customAlphabet)("0123456789", 6);

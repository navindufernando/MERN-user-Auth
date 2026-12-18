import crypto from "crypto";

export const generateVerificationToken = () =>
    crypto.randomInt(100000, 1000000).toString();
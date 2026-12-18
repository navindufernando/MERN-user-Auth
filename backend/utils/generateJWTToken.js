import { SignJWT } from "jose";

export const generateJWTToken = async (res, userId) => {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const token = await new SignJWT({ userId: String(userId) })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(secret);

    res.cookie('token', token, {
        httpOnly: true, // cookies can not be acces by client side scripts
        secure: process.env.NODE_ENV === 'production', // cookies are only sent over HTTPS
        sameSite: 'strict', // cookies are only sent in first-party contexts(same-site)
        maxAge: 7 * 24 * 60 * 60 * 1000, // cookies are valid for 7 days
    })

    return token;
} 
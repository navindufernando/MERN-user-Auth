import { jwtVerify } from "jose";

export const verifyToken = async (req, res, next) => {
    const token = req.cookies.token; // Get the token from the cookies
    if (!token) {
        return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    try {
        const secret = new TextEncoder().encode(process.env.JWT_SECRET);
        const { payload } = await jwtVerify(token, secret);
        if (!payload) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }
        req.userId = payload.userId;
        next(); // Call the next middleware
    } catch (error) {
        console.log("error verifying token", error);
        return res.status(401).json({ success: false, message: "Unauthorized" });
    }
}; 
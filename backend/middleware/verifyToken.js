import jwt from 'jsonwebtoken';

export const verifyToken = (req, res, next) => {
    const token = req.cookies.token; // Get the token from the cookies
    if (!token) {
        return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!decoded) {
            return res.status(401).json({ success: false, message: "Unauthorized" });
        }
        console.log("decoded", decoded);
        req.userId = decoded.userId; // Set the userId in the request object
        next(); // Call the next middleware
    } catch (error) {
        console.log("error verifying token", error);
        return res.status(401).json({ success: false, message: "Unauthorized" });
    }
}; 
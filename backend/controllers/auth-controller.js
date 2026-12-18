import { User } from "../model/user.js";
import bcrypt from "bcryptjs";
import { generateVerificationToken } from "../utils/generateVerificationToken.js";
import { generateJWTToken } from "../utils/generateJWTToken.js";
import {
    sendPasswordResetEmail,
    sendResetSuccessEmail,
    sendVerificationEmail,
    sendWelcomeEmail,
} from "../resend/email.js";
import crypto from "crypto";

export const signup = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "All fields are required" })
        }
        if (String(password).length < 8) {
            return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
        }
        const normalizedEmail = String(email).trim().toLowerCase();
        const userAlreadyExists = await User.findOne({ email: normalizedEmail });
        if (userAlreadyExists) {
            return res.status(400).json({ message: "User already exists" })
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const verificationToken = generateVerificationToken();
        const user = new User({
            name: String(name).trim(),
            email: normalizedEmail,
            password: hashedPassword, // for better security
            verificationToken: verificationToken,
            verificationTokenExpiresAt: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
        })

        await user.save(); // to save the user in the database

        await generateJWTToken(res, user._id); // mongodb create an id for each user

        await sendVerificationEmail(user.email, verificationToken);

        res.status(201).json({
            success: true,
            message: "User created successfully",
            user: {
                ...user._doc,
                password: undefined,
            }
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
}
export const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Email and password are required" });
        }
        const user = await User.findOne({ email: String(email).trim().toLowerCase() });
        if (!user) {
            return res
                .status(400)
                .json({ success: false, message: "Invalid credentials" });
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res
                .status(400)
                .json({ success: false, message: "Invalid credentials" });
        }
        const isVerified = user.isVerified;
        if (!isVerified) {
            return res
                .status(400)
                .json({ success: false, message: "Email not verified" });
        }

        await generateJWTToken(res, user._id);

        res.status(200).json({
            success: true,
            message: "Login successful",
        });
    } catch (error) {
        console.log("error logging in", error);
        res.status(400).json({ success: false, message: error.message });
    }
};
export const logout = (req, res) => {
    res.clearCookie("token");
    res.status(200).json({
        success: true,
        message: "Logged out successful",
    });
}
export const verifyEmail = async (req, res) => {
    const { code } = req.body;
    try {
        if (!code) {
            return res.status(400).json({ success: false, message: "Verification code is required" });
        }
        const user = await User.findOne({
            verificationToken: code,
            verificationTokenExpiresAt: { $gt: Date.now() }
        })
        if (!user) {
            return res.status(400).json({ success: false, message: "Invalid or expired verification token" })
        }
        user.isVerified = true;
        user.verificationToken = undefined;
        user.verificationTokenExpiresAt = undefined;
        await user.save(); // save in the db to get these updates

        await sendWelcomeEmail(user.email, user.name); // send welcome email

        res.status(200).json({ success: true, message: "Email verified successfully" });
    } catch (error) {
        console.log("error in verify email", error);
        res.status(400).json({ success: false, message: error.message });
    }
}
export const forgotPassword = async (req, res) => {
    const { email } = req.body;
    try {
        if (!email) {
            return res.status(400).json({ success: false, message: "Email is required" });
        }
        const user = await User.findOne({ email: String(email).trim().toLowerCase() });
        if (!user) {
            return res.status(200).json({
                success: true,
                message: "If an account exists for that email, a password reset link has been sent.",
            });
        }
        const resetPasswordToken = crypto.randomBytes(32).toString("hex");
        const resetPasswordExpiresAt = Date.now() + 1 * 60 * 60 * 1000; // 1 hour

        user.resetPasswordToken = resetPasswordToken;
        user.resetPasswordExpiresAt = resetPasswordExpiresAt;

        await user.save();
        await sendPasswordResetEmail(
            user.email,
            `${process.env.CLIENT_URL}/reset-password/${resetPasswordToken}`
        );

        res.status(200).json({
            success: true,
            message: "Password reset email sent successfully!",
        });
    } catch (error) {
        console.log("error sending password reset email", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;
        if (!password || String(password).length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters",
            });
        }
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpiresAt: { $gt: Date.now() }
        });
        if (!user) {
            return res.status(400).json({ success: false, message: "Invalid or expired token" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        user.password = hashedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpiresAt = undefined;
        await user.save();

        await sendResetSuccessEmail(user.email);
        res.status(200).json({ success: true, message: "Password reset successfully" });
    } catch (error) {
        console.log("error resetting password", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

export const checkAuth = async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(400).json({ success: false, message: "User not found" });
        }
        res.status(200).json({ success: true, user: { ...user._doc, password: undefined } });
    } catch (error) {
        console.log("error checking auth", error);
        res.status(400).json({ success: false, message: error.message });
    }
};
import { resend } from "./config.js";
import { verificationTokenEmailTemplate, WELCOME_EMAIL_TEMPLATE } from "./email-templates.js";

export const sendVerificationEmail = async (email, verificationToken) => {
    try {
        const { error } = await resend.emails.send({
            from: "Acme <onboarding@resend.dev>",
            to: [email],
            subject: "Verify Your Email Address Now ",
            html: verificationTokenEmailTemplate.replace(
                "{verificationToken}",
                verificationToken
            ),
        });
        if (error) throw new Error(error.message);
    } catch (error) {
        console.log("error sending verification email", error);
        throw new Error("Error sending verification email");
    }
};

export const sendWelcomeEmail = async (email, name) => {
    try {
        const { error } = await resend.emails.send({
            from: "Acme <onboarding@resend.dev>",
            to: [email],
            subject: "Welcome to our platform",
            html: WELCOME_EMAIL_TEMPLATE.replace("{name}", name),
        });
        if (error) console.log("error sending welcome email", error);
    } catch (error) {
        console.log("error sending welcome email", error);
    }
};
export const sendPasswordResetEmail = async (email, resetURL) => {
    try {
        const { data, error } = await resend.emails.send({
            from: "Acme <onboarding@resend.dev>",
            to: [email],
            subject: "Reset Your Password",
            html: `Click <a href="${resetURL}">here</a> to reset your password`,
        });
    } catch (error) {
        console.log("error sending password reset email", error);
    }
};
export const sendResetSuccessEmail = async (email) => {
    try {
        const { data, error } = await resend.emails.send({
            from: "Acme <onboarding@resend.dev>",
            to: [email],
            subject: "Password reset was successful",
            html: `Your password has been reset successfully.`,
        });
    } catch (error) {
        console.log("error sending password reset successful email", error);
    }
};
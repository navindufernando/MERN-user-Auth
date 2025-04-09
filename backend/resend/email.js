import { resend } from "./config.js";
import { verificationTokenEmailTemplate } from "./email-templates.js";

export const sendVerificationEmail = async (email, verificationToken) => {
    try {
        const { data, error } = await resend.emails.send({
            from: "Acme <onboarding@resend.dev>",
            to: [email],
            subject: "Verify Your Email Address Now ",
            html: verificationTokenEmailTemplate.replace(
                "{verificationToken}",
                verificationToken
            ),
        });
    } catch (error) {
        console.log("error sending verification email", error);
        throw new Error("Error sending verification email");
    }
} 
import Mailgen from 'mailgen';
import nodemailer from 'nodemailer';

const sendEmail=async (options) => {
    const mailGenerator = new Mailgen({
        theme: 'default',
        product: {
            name: 'ProjectCamp',
            link: "https://projectcamp.com",
        }
    });

    const emailTextual=mailGenerator.generatePlaintext(options.mailgenContent);
    const emailHtml = mailGenerator.generate(options.mailgenContent);

    const transporter = nodemailer.createTransport({
        host: process.env.MAILTRAP_SMTP_HOST,
        port: process.env.MAILTRAP_SMTP_PORT,
        secure: process.env.MAILTRAP_SMTP_SECURE === 'true',
        auth: {
            user: process.env.MAILTRAP_SMTP_USER,
            pass: process.env.MAILTRAP_SMTP_PASS,
        },
    });
    const mail={
        from: `ProjectCamp <${process.env.MAILTRAP_SMTP_USER}>`,
        to: options.email,
        subject: options.subject,
        text: emailTextual,
        html: emailHtml,
    };

    try{
        await transporter.sendMail(mail);
        console.log(`Email sent to ${options.email}`);
    }catch(error){
        console.error(`Failed to send email to ${options.to}:`, error);
    }
}

const emailVerificationTemplate = (username, verificationLink) => {
    return {
        body: {
            name: username,
            intro: "Welcome to ProjectCamp! We're excited to have you on board.",
            action: {
                instructions: "To get started, please verify your email address by clicking the button below:",
                button: {
                    text: "Verify Your Email Address",
                    link: verificationLink,
                    color: "#22BC66" // Optional: Customize the button color
                }
            },
            outro: "Need help or have questions? Just reply to this email and our team will get back to you as soon as possible."
        }
    };
};

const passwordResetTemplate = (username, resetLink) => {
    return {
        body: {
            name: username,
            intro: "You have requested to reset your password for your ProjectCamp account.",
            action: {
                instructions: "To reset your password, please click the button below:",
                button: {
                    text: "Reset Your Password",
                    link: resetLink,
                    color: "#FF4136" // Optional: Customize the button color    
                }
            },
            outro: "If you did not request a password reset, please ignore this email or contact support if you have questions."
        }
    };
};

export { emailVerificationTemplate, passwordResetTemplate, sendEmail };
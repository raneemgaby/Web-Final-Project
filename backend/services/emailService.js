import nodemailer from "nodemailer";

const emailMode = process.env.EMAIL_MODE || "demo";
const emailUser = process.env.EMAIL_USER;
const emailPassword = process.env.EMAIL_APP_PASSWORD;

let transporter = null;

if (!["real", "demo"].includes(emailMode)) {
    throw new Error("Invalid email mode.");
}

if (emailMode === "real") {
    if (!emailUser || !emailPassword) {
        throw new Error("Email credentials are missing.");
    }

    transporter = nodemailer.createTransport({ service: "gmail", auth:{user:emailUser, pass:emailPassword}} );
}

export async function sendEmail({ to, subject, text }) {
    if (emailMode === "demo") {
        console.log("[DEMO EMAIL]");
        console.log("To:", to);
        console.log("Subject:", subject);
        console.log(text);

        return { mode: "demo" };
    }

    const result = await transporter.sendMail({ from: `"Cloud Airlines" <${emailUser}>`, to, subject, text });

    return { mode:"real", messageId:result.messageId };
}
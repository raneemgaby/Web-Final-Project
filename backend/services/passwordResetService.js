import { randomInt, randomBytes, createHmac, createHash, timingSafeEqual } from "node:crypto";
import { savePasswordResetRequest, findPasswordResetRequest, deletePasswordResetRequest, removeExpiredPasswordResetRequests } from "../data/passwordResetStore.js";
import { sendEmail } from "./emailService.js";

const CODE_DURATION = 5 * 60 * 1000;
const RESET_TOKEN_DURATION = 10 * 60 * 1000;
const RESEND_DELAY = 60 * 1000;
const MAX_ATTEMPTS = 5;
const REQUEST_WINDOW = 60 * 60 * 1000;
const MAX_REQUESTS = 5;

const codeSecret = randomBytes(32);
const requestHistory = new Map();

function generateVerificationCode() {
    return randomInt(100000, 1000000).toString();
}

function generateResetToken() {
    return randomBytes(32).toString("hex");
}

function hashResetToken(token) {
    return createHash("sha256") .update(token) .digest("hex");
}

function hashVerificationCode(accountId, code) {
    return createHmac("sha256", codeSecret) .update(`${accountId}:${code}`) .digest("hex");
}

function checkRequestLimit(accountId) {
    const now = Date.now();
    for (const [id, timestamps] of requestHistory) {
        const active = timestamps.filter( time => now - time < REQUEST_WINDOW );

        if (active.length === 0) {
            requestHistory.delete(id);
        } else {
            requestHistory.set(id, active);
        }
    }

    const history = requestHistory.get(accountId) || [];
    const lastRequest = history[history.length - 1];

    if ( lastRequest !== undefined && now - lastRequest < RESEND_DELAY ) {
        return false;
    }

    if (history.length >= MAX_REQUESTS) {
        return false;
    }

    history.push(now);
    requestHistory.set(accountId, history);

    return true;
}

export async function requestPasswordReset(account) {
    removeExpiredPasswordResetRequests();

    if (!checkRequestLimit(account.id)) {
        return { success: false, reason: "rate_limit" };
    }

    const code = generateVerificationCode();
    const request = { codeHash: hashVerificationCode(account.id, code), createdAt: Date.now(), expiresAt: Date.now() + CODE_DURATION, attempts: 0, verified: false };
    savePasswordResetRequest(account.id, request);

    try {
        await sendEmail({
            to: account.email,
            subject: "Cloud Airlines - Password Reset",
            text: `Hello ${account.firstName}, Your Cloud Airlines password reset verification code is: ${code} This code is valid for 5 minutes. If you did not request a password reset, you can ignore this email. Please do not share this code with anyone. Cloud Airlines Team` });
    } catch (error) {
        if (findPasswordResetRequest(account.id) === request) {
            deletePasswordResetRequest(account.id);
        }
        throw error;
    }
    return { success: true };
}

export function verifyPasswordResetCode(accountId, code) {
    const request = findPasswordResetRequest(accountId);

    if ( !request || request.verified || request.attempts >= MAX_ATTEMPTS ) {
        return false;
    }

    if (typeof code !== "string" || !/^\d{6}$/.test(code)) {
        return false;
    }

    const submittedHash = Buffer.from( hashVerificationCode(accountId, code), "hex" );
    const storedHash = Buffer.from( request.codeHash, "hex" );
    const isCorrect = timingSafeEqual( submittedHash, storedHash );

    if (!isCorrect) {
        request.attempts += 1;
        if (request.attempts >= MAX_ATTEMPTS) {
            deletePasswordResetRequest(accountId);
        }
        return false;
    }
    const resetToken = generateResetToken();

    request.verified = true; 
    request.resetTokenHash = hashResetToken(resetToken);
    request.expiresAt = Date.now() + RESET_TOKEN_DURATION;
    
    delete request.codeHash;
    return resetToken;;
}

export function consumePasswordResetToken(accountId, resetToken) {
    if ( typeof resetToken !== "string" || !/^[a-f0-9]{64}$/.test(resetToken) ) {
        return false;
    }
    const request = findPasswordResetRequest(accountId);
    if ( !request || !request.verified || !request.resetTokenHash ) {
        return false;
    }
    const submittedHash = Buffer.from( hashResetToken(resetToken), "hex" );
    const storedHash = Buffer.from( request.resetTokenHash, "hex" );
    const isCorrect = timingSafeEqual( submittedHash, storedHash );
    if (!isCorrect) {
        return false;
    }
    deletePasswordResetRequest(accountId);
    return true;
}
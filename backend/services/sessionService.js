import { randomBytes } from "node:crypto";

const sessions = new Map();
const SESSION_DURATION = 24 * 60 * 60 * 1000; //one day
const REMEMBER_ME_DURATION = 30 * SESSION_DURATION; //30 days

export function createSession(accountId, rememberMe = false) {
    const sessionId = randomBytes(32).toString("hex");
    const duration = rememberMe ? REMEMBER_ME_DURATION : SESSION_DURATION;
    const session = { accountId, expiresAt: Date.now() + duration };

    sessions.set(sessionId, session);

    return { sessionId, duration };
}

export function getSession(sessionId) {
    const session = sessions.get(sessionId);
    if (!session) {
        return null;
    }
    if (Date.now() >= session.expiresAt) {
        sessions.delete(sessionId);
        return null;
    }
    return session;
}

export function deleteSession(sessionId) {
    sessions.delete(sessionId);
}

export function deleteAccountSessions(accountId) {
    for (const [sessionId, session] of sessions) {
        if (session.accountId === accountId) {
            sessions.delete(sessionId);
        }
    }
}

const cleanupTimer = setInterval(() => {
    for (const [sessionId, session] of sessions) {
        if (Date.now() >= session.expiresAt) {
            sessions.delete(sessionId);
        }
    }
}, 60 * 1000);

cleanupTimer.unref();
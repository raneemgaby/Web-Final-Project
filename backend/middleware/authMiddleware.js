import { getSession } from "../services/sessionService.js";
import { findAccountById } from "../data/mockAccounts.js";

export const SESSION_COOKIE_NAME = "cloud_session";

export function getSessionId(req) {
    const cookieHeader = req.headers.cookie;

    if (typeof cookieHeader !== "string") {
        return null;
    }

    const cookies = cookieHeader.split(";");

    for (const cookie of cookies) {
        const [name, value] = cookie.trim().split("=");

        if (name === SESSION_COOKIE_NAME) {
            return /^[a-f0-9]{64}$/.test(value || "") ? value : null;
        }
    }
    return null;
}

export function optionalAuth(req, res, next) { //for signed-in & guest Allowed
    const sessionId = getSessionId(req);
    const session = sessionId ? getSession(sessionId) : null;
    req.account = session ? findAccountById(session.accountId) || null : null;
    next();
}

export function requireAuth(req, res, next) { //signed-in allowed only,guest rejected with 401
    optionalAuth(req, res, () => {
        if (!req.account) {
            return res.status(401).json({ message: "Authentication required." });
        }
        next();
    });
}
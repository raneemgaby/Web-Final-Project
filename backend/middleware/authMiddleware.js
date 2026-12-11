import { getSession } from "../services/sessionService.js";
import { findAccountById } from "../data/accountRepository.js";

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

export async function optionalAuth(req, res, next) {
  try {
    const sessionId = getSessionId(req);
    const session = sessionId ? getSession(sessionId) : null;
    req.account = session ? await findAccountById(session.accountId) : null;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireAuth(req, res, next) {
  optionalAuth(req, res, (error) => {
    if (error) {
      return next(error);
    }
    if (!req.account) {
      return res.status(401).json({ message: "Authentication required." });
    }

    next();
  });
}
import { validateRegistration, validateLogin, validateRecoveryEmail, validateVerificationCode, validatePasswordReset } from "../../shared/authValidation.js";
import { fromDateInputValue } from "../../shared/dateUtils.js";
import { hashPassword, verifyPassword } from "../services/passwordService.js";
import { findAccountById, findAccountByEmail, findAccountByPassengerId, createAccount, updateAccountPassword } from "../data/accountRepository.js";
import { createSession, deleteSession, deleteAccountSessions } from "../services/sessionService.js";
import { getSessionId, SESSION_COOKIE_NAME } from "../middleware/authMiddleware.js";
import { requestPasswordReset, verifyPasswordResetCode, consumePasswordResetToken } from "../services/passwordResetService.js";

const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" };

function getPublicAccount(account) {
    return {
        id: account.id,
        passengerId: account.passengerId,
        title: account.title,
        Gender: account.Gender,
        firstName: account.firstName,
        lastName: account.lastName,
        DateOfBirth: account.DateOfBirth,
        Nationality: account.Nationality,
        email: account.email,
        phone: account.phone,
        coinBalance: account.coinBalance
    };
}

export async function registerAccount(req, res, next) {
    try {
        const accountData = req.body;
        const errors = validateRegistration(accountData);

        if (Object.keys(errors).length > 0) {
            return res.status(400).json({ message: "Invalid registration information.", errors });
        }

        const email = accountData.email.trim().toLowerCase();

        if ( await findAccountByEmail(email)) {
            return res.status(409).json({ message: "An account with this email already exists." });
        }

        const passwordHash = await hashPassword( accountData.password );

        const account = await createAccount({
            title: accountData.title,
            Gender: accountData.Gender,
            firstName: accountData.FirstName.trim(),
            lastName: accountData.lastName.trim(),
            DateOfBirth: fromDateInputValue( accountData.DateOfBirth ),
            Nationality: accountData.Nationality.trim(),
            email,
            phone: accountData.phone.trim(),
            passwordHash
        });

        if (!account) {
            return res.status(409).json({ message: "An account with this email already exists." });
        }

        return res.status(201).json({ message: "Account created successfully.", account: { id: account.id, passengerId: account.passengerId, firstName: account.firstName, lastName: account.lastName, email: account.email, coinBalance: account.coinBalance } });

    } catch (error) {
        next(error);
    }
}

export async function loginAccount(req, res, next) {
    try {
        const loginData = req.body;
        const errors = validateLogin(loginData);

        if (Object.keys(errors).length > 0) {
            return res.status(400).json({ message: "Invalid login information.", errors });
        }

        const identifier = loginData.identifier.trim();
        const account = identifier.includes("@") ? await findAccountByEmail(identifier) : await findAccountByPassengerId(identifier);

        if (!account || !account.passwordHash) {
            return res.status(401).json({ message: "Invalid Passenger ID, email or password." });
        }

        const currentPasswordHash = account.passwordHash;
        const isPasswordCorrect = await verifyPassword( loginData.password, currentPasswordHash );

        const latestAccount = await findAccountById(account.id);

        if ( !isPasswordCorrect || !latestAccount || latestAccount.passwordHash !== currentPasswordHash ) {
            return res.status(401).json({ message: "Invalid Passenger ID, email or password." });
        }

        const previousSessionId = getSessionId(req);
        if (previousSessionId) {
            deleteSession(previousSessionId);
        }

        const rememberMe = loginData.rememberMe === true;
        const { sessionId, duration } = createSession( account.id, rememberMe );
        res.cookie( SESSION_COOKIE_NAME, sessionId, { ...cookieOptions, ...(rememberMe ? { maxAge: duration } : {}) } );

        return res.status(200).json({ message: "Login successful.", account: getPublicAccount(account) });

    } catch (error) {
        next(error);
    }
}

export async function forgotPassword(req, res, next) {
    try {
        const email = req.body?.email;
        const error = validateRecoveryEmail(email);

        if (error) {
            return res.status(400).json({ message: error });
        }
        const account = await findAccountByEmail( email.trim().toLowerCase() );
        if (account && account.passwordHash) {
            try {
                await requestPasswordReset(account);
            } catch {
                console.error("Password recovery email delivery failed.");
            }
        }
        return res.status(200).json({ message: "If an account exists with this email, a verification code will be sent." });
    } catch (error) {
        next(error);
    }
}

export async function verifyRecoveryCode(req, res, next) {
    try {
        const { email, code } = req.body || {};
        const emailError = validateRecoveryEmail(email);
        const codeError = validateVerificationCode(code);

        if (emailError || codeError) {
            return res.status(400).json({ message: emailError || codeError });
        }
        const account = await findAccountByEmail( email.trim().toLowerCase() );
        const resetToken = account ? verifyPasswordResetCode(account.id, code) : false;
        if (!resetToken) {
            return res.status(400).json({ message: "Invalid or expired verification code." });
        }
        return res.status(200).json({ message: "Verification successful.", resetToken });
    } catch (error) {
        next(error);
    }
}

export async function resetPassword(req, res, next) {
    try {
        const { email, resetToken, password, confirmPassword } = req.body || {};
        const emailError = validateRecoveryEmail(email);
        if (emailError) {
            return res.status(400).json({ message: emailError });
        }

        const errors = validatePasswordReset({ password, confirmPassword });
        if (Object.keys(errors).length > 0) {
            return res.status(400).json({ message: "Invalid password information.", errors });
        }

        const account = await findAccountByEmail( email.trim().toLowerCase() );
        if ( !account || typeof resetToken !== "string" || !/^[a-f0-9]{64}$/.test(resetToken) ) {
            return res.status(400).json({ message: "Invalid or expired password reset authorization." });
        }
        const passwordHash = await hashPassword(password);
        const isAuthorized = consumePasswordResetToken( account.id, resetToken );
        if (!isAuthorized) {
            return res.status(400).json({ message: "Invalid or expired password reset authorization." });
        }
        await updateAccountPassword(account.id, passwordHash);
        deleteAccountSessions(account.id);
        return res.status(200).json({ message: "Password reset successfully. Please sign in with your new password." });
    } catch (error) {
        next(error);
    }
}

export function getCurrentAccount(req, res) {
    return res.status(200).json({ account: getPublicAccount(req.account) });
}

export function logoutAccount(req, res) {
    const sessionId = getSessionId(req);
    if (sessionId) {
        deleteSession(sessionId);
    }
    res.clearCookie( SESSION_COOKIE_NAME, cookieOptions );
    return res.status(200).json({ message: "Logged out successfully." });
}
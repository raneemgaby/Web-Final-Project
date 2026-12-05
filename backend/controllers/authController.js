import { validateRegistration, validateLogin } from "../../shared/authValidation.js";
import { fromDateInputValue } from "../../shared/dateUtils.js";
import { hashPassword, verifyPassword } from "../services/passwordService.js";
import { findAccountByEmail, findAccountByPassengerId, createAccount } from "../data/mockAccounts.js";

export async function registerAccount(req, res, next) {
    try {
        const accountData = req.body;
        const errors = validateRegistration(accountData);

        if (Object.keys(errors).length > 0) {
            return res.status(400).json({ message: "Invalid registration information.", errors });
        }

        const email = accountData.email.trim().toLowerCase();

        if (findAccountByEmail(email)) {
            return res.status(409).json({ message: "An account with this email already exists." });
        }

        const passwordHash = await hashPassword( accountData.password );

        const account = createAccount({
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
        const account = identifier.includes("@") ? findAccountByEmail(identifier) : findAccountByPassengerId(identifier);

        if (!account || !account.passwordHash) {
            return res.status(401).json({ message: "Invalid Passenger ID, email or password." });
        }

        const isPasswordCorrect = await verifyPassword( loginData.password, account.passwordHash );

        if (!isPasswordCorrect) {
            return res.status(401).json({ message: "Invalid Passenger ID, email or password." });
        }

        return res.status(200).json({
            message: "Login successful.",
            account: { id: account.id, passengerId: account.passengerId, title: account.title, Gender: account.Gender, firstName: account.firstName, lastName: account.lastName, DateOfBirth: account.DateOfBirth, Nationality: account.Nationality, email: account.email, phone: account.phone, coinBalance: account.coinBalance }
        });

    } catch (error) {
        next(error);
    }
}
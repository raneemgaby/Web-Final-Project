import { personalFields, validatePersonalField, isValidEmail, parseValidDate } from "./commonValidation.js";
import { fromDateInputValue } from "./dateUtils.js";

export function validateLogin(loginData) {
    const errors = {};
    const identifier = typeof loginData?.identifier === "string" ? loginData.identifier.trim() : "";
    const passengerIdPattern = /^PAX-\d{6}$/i;

    if (!identifier) {
        errors.identifier = "Passenger ID or email is required.";
    } else if ( !isValidEmail(identifier) && !passengerIdPattern.test(identifier) ) {
        errors.identifier = "Enter a valid Passenger ID or email.";
    }

    if ( typeof loginData?.password !== "string" || !loginData.password ) { errors.password = "Password is required."; } else if (loginData.password.length > 128) {
        errors.password = "Password is too long.";
    }

    return errors;
}

export function validatePassword(password) {
    const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

    if (typeof password !== "string" || !password) {
        return "Password is required.";
    }

    if (password.length > 128) {
        return "Password must not exceed 128 characters.";
    }

    if (!passwordPattern.test(password)) {
        return "Use at least 8 characters, including uppercase, lowercase and a number.";
    }

    return "";
}

export function validateConfirmPassword(password, confirmPassword) {
    if ( typeof confirmPassword !== "string" || !confirmPassword ) {
        return "Please confirm your password.";
    }

    if (password !== confirmPassword) {
        return "Passwords do not match.";
    }

    return "";
}

export function validateRegistration(accountData) {
    const errors = {};

    if ( !accountData || typeof accountData !== "object" || Array.isArray(accountData) ) {
        return { general: "Invalid registration information." };
    }

    personalFields.forEach(field => {
        const value = field === "DateOfBirth" ? fromDateInputValue(accountData[field]) : accountData[field];
        const error = validatePersonalField(field, value);

        if (error) {
            errors[field] = error;
        }
    });

    if (!errors.DateOfBirth) {
        const birthDate = parseValidDate( fromDateInputValue(accountData.DateOfBirth) );

        const today = new Date();

        const minimumBirthDate = new Date( today.getFullYear() - 18, today.getMonth(), today.getDate() );

        if (birthDate > minimumBirthDate) {
            errors.DateOfBirth = "You must be at least 18 years old.";
        }
    }

    const passwordError = validatePassword(accountData.password);
    const confirmPasswordError = validateConfirmPassword( accountData.password, accountData.confirmPassword );

    if (passwordError) {
        errors.password = passwordError;
    }

    if (confirmPasswordError) {
        errors.confirmPassword = confirmPasswordError;
    }

    if (accountData.acceptedTerms !== true) {
        errors.acceptedTerms =
            "You must accept the Terms and Conditions.";
    }

    return errors;
}

export function validateRecoveryEmail(email) {
    if (typeof email !== "string" || !email.trim()) {
        return "Email address is required.";
    }

    if (!isValidEmail(email)) {
        return "Please enter a valid email address.";
    }

    return "";
}

export function validateVerificationCode(code) {
    if ( typeof code !== "string" || !/^\d{6}$/.test(code) ) {
        return "Please enter a valid six-digit code.";
    }

    return "";
}

export function validatePasswordReset(passwordData) {
    const errors = {};

    const passwordError = validatePassword( passwordData?.password );

    const confirmPasswordError = validateConfirmPassword( passwordData?.password, passwordData?.confirmPassword );

    if (passwordError) {
        errors.password = passwordError;
    }

    if (confirmPasswordError) {
        errors.confirmPassword = confirmPasswordError;
    }

    return errors;
}
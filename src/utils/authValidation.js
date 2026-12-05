import { personalFields, validatePersonalField, isValidEmail, parseValidDate } from "./commonValidation.js";
import { fromDateInputValue } from "./passengerUtils.js";

export function validateLogin(loginData) {
    const errors = {};
    const identifier = loginData.identifier.trim();
    const passengerIdPattern = /^PAX-\d{6}$/i;

    if (!identifier) {
        errors.identifier = "Passenger ID or email is required.";
    } else if ( !isValidEmail(identifier) && !passengerIdPattern.test(identifier) ) {
        errors.identifier = "Enter a valid Passenger ID or email.";
    }

    if (!loginData.password) {
        errors.password = "Password is required.";
    }

    return errors;
}

export function validateRegistration(accountData) {
    const errors = {};
    const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

    personalFields.forEach(field => { const value = field === "DateOfBirth" ? fromDateInputValue(accountData[field]) : accountData[field];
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

    if (!passwordPattern.test(accountData.password)) {
        errors.password = "Use at least 8 characters, including uppercase, lowercase and a number.";
    }

    if (!accountData.confirmPassword) {
        errors.confirmPassword = "Please confirm your password.";
    } else if ( accountData.password !== accountData.confirmPassword ) {
        errors.confirmPassword = "Passwords do not match.";
    }

    if (!accountData.acceptedTerms) {
        errors.acceptedTerms = "You must accept the Terms and Conditions.";
    }

    return errors;
}
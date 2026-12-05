import { nationalities } from "../../shared/nationalities.js";

const allowedTitles = ["Mr", "Mrs", "Ms", "Miss", "Dr"];
const allowedGenders = ["Male", "Female"];

const namePattern = /^[\p{L}\p{M}]+(?:[ .’'-][\p{L}\p{M}]+)*$/u;

const emailPattern = /^[A-Za-z0-9_+-]+(?:\.[A-Za-z0-9_+-]+)*@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

const phonePattern = /^\+?[\d\s()-]+$/;

export const personalFields = [ "title", "Gender", "FirstName", "lastName", "DateOfBirth", "Nationality", "email", "phone" ];

export function parseValidDate(value) {
    if ( typeof value !== "string" || !/^\d{2}\/\d{2}\/\d{4}$/.test(value) ) {
        return null;
    }

    const [day, month, year] = value.split("/").map(Number);
    const date = new Date(year, month - 1, day);

    if ( date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day ) {
        return null;
    }

    return date;
}

export function isValidEmail(value) {
    return typeof value === "string" && emailPattern.test(value.trim());
}

export function validatePersonalField(fieldName, rawValue) {
    if ( typeof rawValue !== "string" || rawValue.trim() === "" ) {
        return "This field is required.";
    }

    const value = rawValue.trim();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch (fieldName) {

        case "title":
            return !allowedTitles.includes(rawValue) ? "Please select a valid title." : "";

        case "Gender":
            return !allowedGenders.includes(rawValue) ? "Please select a valid gender." : "";

        case "FirstName":
            return !namePattern.test(value) ? "Please enter a valid first name." : "";

        case "lastName":
            return !namePattern.test(value) ? "Please enter a valid last name." : "";

        case "Nationality":
            return !nationalities.includes(value) ? "Please select a valid nationality." : "";

        case "DateOfBirth": {
            const birthDate = parseValidDate(value);
            return !birthDate || birthDate > today ? "Please enter a valid date of birth." : "";
        }

        case "email":
            return !isValidEmail(value) ? "Please enter a valid email address." : "";

        case "phone": {
            const phoneDigits = value.replace(/\D/g, "");
            return ( !phonePattern.test(rawValue) || phoneDigits.length < 7 || phoneDigits.length > 15 ) ? "Phone number is incomplete or invalid." : "";
        }

        default:
            return "";
    }
}
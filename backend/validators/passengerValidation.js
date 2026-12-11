import { requiredFields, validateField } from "../../shared/passengerValidation.js";

export function validateRequiredFields(passenger) {
    if ( !passenger || typeof passenger !== "object" || Array.isArray(passenger) ) {
        return [...requiredFields];
    }

    const missingFields = requiredFields.filter(field => {
        return ( typeof passenger[field] !== "string" || passenger[field].trim() === "" );
    });

    return missingFields;
}

export function validatePassengerValues(passenger) {
    if ( !passenger || typeof passenger !== "object" || Array.isArray(passenger) ) {
        return [...requiredFields];
    }

    return requiredFields.filter(field => { return validateField(field, passenger[field]) !== ""; });
}
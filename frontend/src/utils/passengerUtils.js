import { parseValidDate } from "../../../shared/commonValidation.js";
import { toDateInputValue } from "../../../shared/dateUtils.js";

export function getPassengerIdentityType(dateOfBirth) {
    const normalizedDate = toDateInputValue(dateOfBirth);

    if (!normalizedDate) {
        return "Unknown";
    }

    const [year, month, day] = normalizedDate.split("-");
    const birthDate = parseValidDate(`${day}/${month}/${year}`);
    const today = new Date();

    if (!birthDate || birthDate > today) {
        return "Unknown";
    }
    let age = today.getFullYear() - birthDate.getFullYear();
    if ( today.getMonth() < birthDate.getMonth() || ( today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate() ) ) {
        age -= 1;
    }

    return age >= 18 ? "Adult" : "Child";
}
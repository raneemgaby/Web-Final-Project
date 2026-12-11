import { parseValidDate } from "./commonValidation.js";

export function toDateInputValue(date) {
    if (typeof date !== "string") {
        return "";
    }
    const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(date);
    if (!match) {
        return "";
    }

    const [, dayText, monthText, yearText] = match;
    const day = dayText.padStart(2, "0");
    const month = monthText.padStart(2, "0");

    if (!parseValidDate(`${day}/${month}/${yearText}`)) {
        return "";
    }
    return `${yearText}-${month}-${day}`;
}

export function fromDateInputValue(date) {
    if (typeof date !== "string") {
        return "";
    }
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    if (!match) {
        return "";
    }
    const [, year, month, day] = match;
    const formattedDate = `${day}/${month}/${year}`;
    if (!parseValidDate(formattedDate)) {
        return "";
    }
    return formattedDate;
}
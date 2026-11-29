import { cardNetworks } from "../data/cardNetworks.js";

export function getCardDigits(cardNumber) {
    return cardNumber.replace(/\D/g, "");
}

export function detectCardNetwork(cardNumber) {
    const digits = getCardDigits(cardNumber);
    if (digits.length < 6) {
        return null;
    }
    return cardNetworks.find(network=>network.pattern.test(digits)) ?? null;
}

export function formatCardNumber(cardNumber) {

    const digits = getCardDigits(cardNumber).slice(0, 19);
    const network = detectCardNetwork(digits);

    if (network?.id === "amex") {
        return [digits.slice(0, 4),digits.slice(4, 10),digits.slice(10)].filter(Boolean).join(" ");
    }

    if (network?.id === "diners" && digits.length <= 14) {
        return [
            digits.slice(0, 4),
            digits.slice(4, 10),
            digits.slice(10)
        ].filter(Boolean).join(" ");
    }

    return digits.match(/.{1,4}/g)?.join(" ") ?? "";
}

export function formatExpiryDate(value) {
    const digits = value.replace(/\D/g, "").slice(0, 4);

    if (digits.length <= 2) {
        return digits;
    }

    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function formatCVV(value, maxLength = 4) {
    return value.replace(/\D/g, "").slice(0, maxLength);
}
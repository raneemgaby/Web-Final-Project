import { cardNetworks } from "../data/cardNetworks.js";

export function getCardDigits(cardNumber) {
    return cardNumber.replace(/\D/g, "");
}

export function detectCardNetwork(cardNumber) {
    
    const digits = getCardDigits(cardNumber);
    if (digits.length < 6) {
        return null;
    }

    return cardNetworks.find(network => network.pattern.test(digits)) ?? null;
}
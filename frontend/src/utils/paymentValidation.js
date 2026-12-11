import {getCardDigits,detectCardNetwork} from "./cardUtils.js";

export function isValidLuhn(cardNumber){

    const digits = getCardDigits(cardNumber);
    if (!digits) {return false;}
    let sum = 0;
    let shouldDouble = false;

    for (let i = digits.length - 1; i >= 0; i--) {
        let digit = Number(digits[i]);

        if (shouldDouble) {
            digit *= 2;

            if (digit > 9) {
                digit -= 9;
            }
        }
        sum += digit;
        shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
}

export function validateCardNumber(cardNumber) {
    const digits = getCardDigits(cardNumber);
    if (!digits) {return "Card number is required";}

    const network = detectCardNetwork(digits);
    if (!network) {return "Enter a recognized card number";}

    if (!network.lengths.includes(digits.length)) {
        return `Invalid card number length for ${network.name}`;
    }

    if (network.id !== "unionpay" && !isValidLuhn(digits)) {
        return "Invalid card number";
    }

    return "";
}

export function validateCardHolderName(name) {
    const trimmedName = name.trim();
    if (!trimmedName) {return "Name on card is required";}

    if (!/\p{L}/u.test(trimmedName)) {return "Enter a valid cardholder name";}
    if (/\p{N}/u.test(trimmedName)) {return "Cardholder name cannot contain numbers";}

    return "";
}

export function validateExpiryDate(expiryDate) {
    if (!expiryDate) {return "Expiry date is required";}

    if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
        return "Enter expiry date in MM/YY format";
    }

    const [month, year] = expiryDate.split("/").map(Number);

    if (month < 1 || month > 12) {
        return "Enter a valid expiry month";
    }

    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    const expiryYear = 2000 + year;

    if (expiryYear < currentYear ||(expiryYear === currentYear && month < currentMonth)) {
        return "This card has expired";
    }

    return "";
}

export function validateCVV(cvv, cardNumber) {
    if (!cvv) {return "Security code is required";}

    const network = detectCardNetwork(cardNumber);
    if (!network) {return "Enter a valid card number first";}

    if (!/^\d+$/.test(cvv) ||cvv.length !== network.cvvLength) {
        return `Enter a ${network.cvvLength}-digit security code`;
    }

    return "";
}

export function validatePaymentDetails(cardDetails) {
    return {
        cardNumber: validateCardNumber(cardDetails.cardNumber),
        cardHolderName: validateCardHolderName(cardDetails.cardHolderName),
        expiryDate: validateExpiryDate(cardDetails.expiryDate),
        cvv: validateCVV(cardDetails.cvv,cardDetails.cardNumber)
    };
}
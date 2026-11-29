import {mockBookings,demoPaymentTokens} from "../data/mockPaymentData.js";
import {findAccountById} from "../data/mockAccounts.js";

export function validatePaymentRequest(data) {
    const errors = {};

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return {request: "Invalid payment request"};
    }

    const {bookingId,paymentToken,useCoins,accountId} = data;

    if (typeof bookingId !== "string" || !mockBookings.some(booking => booking.id === bookingId)) {
        errors.bookingId = "Invalid booking ID";
    }

    if (typeof paymentToken !== "string" || !Object.values(demoPaymentTokens).includes(paymentToken)) {
        errors.paymentToken = "Invalid demo payment token";
    }

    if (typeof useCoins !== "boolean") {
        errors.useCoins= "Coin discount selection must be a Boolean";
    }

    if (accountId !== undefined && accountId !== null) {
        if (typeof accountId !== "string" || !findAccountById(accountId)) {
            errors.accountId = "Invalid account ID";
        }
    }

    if (useCoins === true && !accountId) {
        errors.useCoins ="An account is required to redeem coins";
    }

    const allowedFields = ["bookingId","paymentToken","useCoins","accountId"];

    if (Object.keys(data).some(field=> !allowedFields.includes(field))) {
        errors.request ="Unexpected payment request fields";
    }

    return errors;
}
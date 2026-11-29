import { paymentRules } from "../data/mockPaymentData.js";

//determine whether the customer is eligible for a discount.
export function canRedeemCoins(coinBalance) {
    return coinBalance >= paymentRules.requiredCoins;
}

export function calculateCoinDiscount(totalPayment, useCoins) {
    if (!useCoins) { //If the customer does not apply the discount, the function returns 0
        return 0;
    }
    return Math.round(totalPayment * paymentRules.discountRate * 100) / 100;
}

export function calculateEarnedCoins(ticketCount) {
    return ticketCount * paymentRules.coinsPerTicket;
}

export function calculateRedeemedCoins(useCoins) {
    return useCoins? paymentRules.requiredCoins: 0;
}

export function calculateUpdatedCoinBalance(currentBalance,redeemedCoins,earnedCoins) {
    return currentBalance - redeemedCoins + earnedCoins;
}
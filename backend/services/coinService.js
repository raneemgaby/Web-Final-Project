const paymentRules = {
  requiredCoins: 100,
  discountRate: 0.10,
  coinsPerTicket: 5
};

export function canRedeemCoins(coinBalance) {
  return coinBalance >= paymentRules.requiredCoins;
}

export function calculateCoinDiscount(totalPayment, useCoins) {
  if (!useCoins) {
    return 0;
  }

  return Math.round(
    totalPayment * paymentRules.discountRate * 100
  ) / 100;
}

export function calculateEarnedCoins(ticketCount) {
  return ticketCount * paymentRules.coinsPerTicket;
}

export function calculateRedeemedCoins(useCoins) {
  return useCoins ? paymentRules.requiredCoins : 0;
}
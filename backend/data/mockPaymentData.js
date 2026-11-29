export const mockBookings = [
    {
        id: "BOOKING-001",
        ticketClass: "VIP",
        ticketPrice: 1450,
        baggagePricePerKg: 3,
        extraBaggageWeight: 10,
        ticketCount: 1,
        currency: "USD"
    }
];

export const paymentRules = {
    requiredCoins: 100,
    discountRate: 0.10,
    coinsPerTicket: 5
};

export const demoPaymentTokens = {
    success: "demo_payment_success",
    declined: "demo_payment_declined"
};
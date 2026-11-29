export function calculateTicketTotal(ticketPrice, ticketCount) {
    return ticketPrice * ticketCount;
}

export function calculateBaggageTotal(weight, pricePerKg) {
    return weight * pricePerKg;
}

export function calculateBookingTotal(ticketTotal, baggageTotal) {
    return ticketTotal + baggageTotal;
}

export function formatPrice(amount, currency = "USD") {
    return new Intl.NumberFormat("en-US", {style: "currency",currency: currency}).format(amount);
}
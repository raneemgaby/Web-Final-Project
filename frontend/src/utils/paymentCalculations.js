import { calculateTotalBaggagePrice } from "../../../shared/baggageCalculations.js";
export const COINS_PER_TICKET = 5;
export const REQUIRED_COINS = 100;
export const DISCOUNT_RATE = 0.10;

export function calculateTicketTotal(ticketPrice, ticketCount) {
  return ticketPrice * ticketCount;
}

export function calculateBaggageTotal(weights, pricePerKg) {
  if (Array.isArray(weights)) {
    return calculateTotalBaggagePrice(weights);
  }
  return weights * pricePerKg;
}

export function calculateBookingTotal(ticketTotal, baggageTotal) {
  return ticketTotal + baggageTotal;
}

export function formatPrice(amount, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

export function calculateEarnedCoins(ticketCount) {
  return ticketCount * COINS_PER_TICKET;
}

export function calculateCoinDiscount(totalPayment) {
  return Math.round(totalPayment * DISCOUNT_RATE * 100) / 100;
}

export function calculateFinalPayment(totalPayment, discount) {
  return Math.round((totalPayment - discount) * 100) / 100;
}
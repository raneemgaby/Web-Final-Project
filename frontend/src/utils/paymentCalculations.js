import { calculateTotalBaggagePrice } from "../../../shared/baggageCalculations.js";
import { calculateTotalSeatPrice } from "../../../shared/seatLayout.js";
import { calculateTotalMealPrice } from "../../../shared/mealOptions.js";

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

export function calculateSeatTotal(selectedSeats = []) {
  return calculateTotalSeatPrice(selectedSeats);
}

export function calculateMealTotal(selectedMeals = []) {
  return calculateTotalMealPrice(selectedMeals);
}

export function calculateBookingTotal( ticketTotal, baggageTotal, seatTotal = 0, mealTotal = 0 ) {
  return Math.round( (ticketTotal + baggageTotal + seatTotal + mealTotal) * 100 ) / 100;
}

export function formatPrice(amount, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

export function calculateEarnedCoins(ticketCount) {
  return ticketCount * COINS_PER_TICKET;
}

export function calculateCoinDiscount(totalPayment) {
  return Math.round( totalPayment * DISCOUNT_RATE * 100 ) / 100;
}

export function calculateFinalPayment(totalPayment, discount) {
  return Math.round( (totalPayment - discount) * 100 ) / 100;
}
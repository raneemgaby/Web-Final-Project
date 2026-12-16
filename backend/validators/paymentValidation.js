import { validateRequiredFields, validatePassengerValues } from "./passengerValidation.js";

import { isValidBaggageWeight } from "../../shared/baggageCalculations.js";
import {
  isSeatValidForClass
} from "../../shared/seatLayout.js";
import { mealOptions } from "../../shared/mealOptions.js";

const allowedClasses = [ "economy", "comfort", "vip" ];
const allowedMeals = [ "", "Standard Meal", "Vegetarian Meal", "Halal Meal", "Vegan Meal", ...mealOptions ];
export function validatePaymentRequest(data) {
  const errors = {};

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { request: "Invalid payment request" };
  }

  const { requestId, flightId, ticketClass, passengers, selectedSeats, selectedMeals, extraBaggage, paymentToken, useCoins } = data;

  if ( typeof requestId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId) ) {
    errors.requestId = "Invalid payment request ID";
  }

  if ( !Number.isInteger(flightId) || flightId <= 0 || flightId > 2147483647 ) {
    errors.flightId = "Invalid flight ID";
  }

  if (!allowedClasses.includes(ticketClass)) {
    errors.ticketClass = "Invalid ticket class";
  }

  if (!Array.isArray(passengers) || passengers.length === 0) {
    errors.passengers = "At least one passenger is required";
  } else {
    const passengerErrors = [];

    passengers.forEach((passenger, index) => {
      const missingFields = validateRequiredFields(passenger);
      const invalidFields = validatePassengerValues(passenger);

      if (missingFields.length || invalidFields.length) {
        passengerErrors.push({ passengerNumber: index + 1, missingFields, invalidFields });
      }
    });

    if (passengerErrors.length > 0) {
      errors.passengers = passengerErrors;
    }
  }

  const passengerCount = Array.isArray(passengers) ? passengers.length : 0;

  if (
    !Array.isArray(selectedSeats) ||
    selectedSeats.length !== passengerCount ||
    selectedSeats.some(
      seat => !isSeatValidForClass(seat, ticketClass)
    ) ||
    new Set(selectedSeats).size !== selectedSeats.length
  ) {
    errors.selectedSeats =
      "Invalid seat selection for the selected ticket class";
  }

  if ( !Array.isArray(selectedMeals) || selectedMeals.length !== passengerCount || selectedMeals.some(meal => !allowedMeals.includes(meal)) ) {
    errors.selectedMeals = "Invalid meal selection";
  }

  if ( !Array.isArray(extraBaggage) || extraBaggage.length !== passengerCount || extraBaggage.some(weight => !isValidBaggageWeight(weight)) ) {
    errors.extraBaggage = "Invalid extra baggage selection";
  }

  if ( typeof paymentToken !== "string" || !paymentToken.trim() ) {
    errors.paymentToken = "Invalid payment token";
  }

  if (typeof useCoins !== "boolean") {
    errors.useCoins = "Coin discount selection must be a Boolean";
  }

  const allowedFields = [ "requestId", "flightId", "ticketClass", "passengers", "selectedSeats", "selectedMeals", "extraBaggage", "paymentToken", "useCoins" ];
  if ( Object.keys(data).some(field => !allowedFields.includes(field)) ) {
    errors.request = "Unexpected payment request fields";
  }

  return errors;
}
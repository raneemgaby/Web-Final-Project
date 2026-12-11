export const MAX_EXTRA_BAGGAGE = 30;

export function isValidBaggageWeight(weight) {
  return ( Number.isInteger(weight) && weight >= 0 && weight <= MAX_EXTRA_BAGGAGE );
}

export function calculatePassengerBaggagePrice(weight) {
  if (!isValidBaggageWeight(weight)) {
    throw new Error("Invalid extra baggage weight");
  }

  if (weight <= 10) {
    return weight * 3;
  }

  return 30 + (weight - 10) * 2.5;
}

export function calculateTotalBaggagePrice(weights = []) {
  return weights.reduce((total, weight) => { return total + calculatePassengerBaggagePrice(weight); }, 0);
}

export function calculateTotalBaggageWeight(weights = []) {
  return weights.reduce((total, weight) => { return total + weight; }, 0);
}
import { parseValidDate } from "./commonValidation.js";
import { fromDateInputValue } from "./dateUtils.js";

export function getMinimumPassportExpiry(booking) {
  const arrivalDate = booking?.returnFlight ? booking.returnFlight.arrivalDate : booking?.departureFlight?.arrivalDate;

  if (!arrivalDate) {
    return null;
  }
  return parseValidDate(fromDateInputValue(arrivalDate));
}
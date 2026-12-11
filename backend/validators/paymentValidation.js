export function validatePaymentRequest(data) {
  const errors = {};

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { request: "Invalid payment request" };
  }

  const { bookingId, paymentToken, useCoins } = data;

  const validBookingId =
    (typeof bookingId === "string" && bookingId.trim().length > 0) ||
    (Number.isSafeInteger(bookingId) && bookingId > 0);

  if (!validBookingId) {
    errors.bookingId = "Invalid booking ID";
  }

  if (typeof paymentToken !== "string" || !paymentToken.trim()) {
    errors.paymentToken = "Invalid payment token";
  }

  if (typeof useCoins !== "boolean") {
    errors.useCoins = "Coin discount selection must be a Boolean";
  }

  const allowedFields = [
    "bookingId",
    "paymentToken",
    "useCoins"
  ];

  if (Object.keys(data).some(field => !allowedFields.includes(field))) {
    errors.request = "Unexpected payment request fields";
  }

  return errors;
}
export function getTripCategory(booking) {
  if (booking.status === "cancelled") {
    return "cancelled";
  }

  if (booking.status === "completed") {
    return "past";
  }

  const arrivalDate = new Date(
    booking.flight.arrivalAt
  );

  const currentDate = new Date();

  if (arrivalDate <= currentDate) {
    return "past";
  }

  return "upcoming";
}

export function groupBookings(bookings) {
  return {
    upcoming: bookings.filter(
      (booking) => getTripCategory(booking) === "upcoming"
    ),

    past: bookings.filter(
      (booking) => getTripCategory(booking) === "past"
    ),

    cancelled: bookings.filter(
      (booking) => getTripCategory(booking) === "cancelled"
    )
  };
}
export function calculateRefund(booking) {
  if (!booking.cancellationProtection) {
    return 0;
  }

  return Number((booking.totalPrice * 0.8).toFixed(2));
}
export function canCancelBooking(booking) {
  return (
    booking.status === "confirmed" &&
    new Date(booking.flight.departureAt).getTime() > Date.now()
  );
}
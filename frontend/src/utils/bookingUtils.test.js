import test from "node:test";
import assert from "node:assert/strict";

import {
  getTripCategory,
  groupBookings,
  calculateRefund,
  canCancelBooking
} from "./bookingUtils.js";

const now = Date.now();
const oneDay = 24 * 60 * 60 * 1000;

const upcomingBooking = {
  id: 1,
  status: "confirmed",
  totalPrice: 1000,
  cancellationProtection: true,
  flight: {
    departureAt: new Date(now + oneDay).toISOString(),
    arrivalAt: new Date(now + oneDay * 2).toISOString()
  }
};

const pastBooking = {
  ...upcomingBooking,
  id: 2,
  flight: {
    departureAt: new Date(now - oneDay * 2).toISOString(),
    arrivalAt: new Date(now - oneDay).toISOString()
  }
};

const cancelledBooking = {
  ...upcomingBooking,
  id: 3,
  status: "cancelled"
};

const completedBooking = {
  ...pastBooking,
  id: 4,
  status: "completed"
};

const departedBooking = {
  ...upcomingBooking,
  id: 5,
  flight: {
    departureAt: new Date(now - oneDay).toISOString(),
    arrivalAt: new Date(now + oneDay).toISOString()
  }
};

test("Categorizes future bookings as upcoming", () => {
  assert.equal(
    getTripCategory(upcomingBooking),
    "upcoming"
  );
});

test("Categorizes arrived flights as past", () => {
  assert.equal(
    getTripCategory(pastBooking),
    "past"
  );
});

test("Categorizes cancelled bookings correctly", () => {
  assert.equal(
    getTripCategory(cancelledBooking),
    "cancelled"
  );
});

test("Categorizes completed bookings as past", () => {
  assert.equal(
    getTripCategory(completedBooking),
    "past"
  );
});

test("Groups bookings into correct categories", () => {
  const result = groupBookings([
    upcomingBooking,
    pastBooking,
    cancelledBooking,
    completedBooking
  ]);

  assert.deepEqual(result.upcoming, [
    upcomingBooking
  ]);

  assert.deepEqual(result.past, [
    pastBooking,
    completedBooking
  ]);

  assert.deepEqual(result.cancelled, [
    cancelledBooking
  ]);
});

test("Handles an empty booking list", () => {
  assert.deepEqual(groupBookings([]), {
    upcoming: [],
    past: [],
    cancelled: []
  });
});

test("Calculates 80 percent refund for protected bookings", () => {
  assert.equal(
    calculateRefund(upcomingBooking),
    800
  );
});

test("Calculates full refund for protected bookings", () => {
  assert.equal(
    calculateRefund(upcomingBooking),
    1000
  );
});

test("Calculates full refund without cancellation protection", () => {
  const booking = {
    ...upcomingBooking,
    cancellationProtection: false
  };

  assert.equal(calculateRefund(booking), 1000);
});

test("Preserves the full paid amount including decimal places", () => {
  const booking = {
    ...upcomingBooking,
    totalPrice: 123.45
  };

  assert.equal(calculateRefund(booking), 123.45);
});

test("Refunds the final amount paid after discounts", () => {
  const booking = {
    ...upcomingBooking,
    totalPrice: 291.67
  };

  assert.equal(calculateRefund(booking), 291.67);
});

test("Allows cancellation before departure", () => {
  assert.equal(
    canCancelBooking(upcomingBooking),
    true
  );
});

test("Prevents cancellation of past bookings", () => {
  assert.equal(
    canCancelBooking(pastBooking),
    false
  );
});

test("Prevents cancellation of cancelled bookings", () => {
  assert.equal(
    canCancelBooking(cancelledBooking),
    false
  );
});

test("Prevents cancellation of completed bookings", () => {
  assert.equal(
    canCancelBooking(completedBooking),
    false
  );
});

test("Prevents cancellation after departure but before arrival", () => {
  assert.equal(
    canCancelBooking(departedBooking),
    false
  );
});

test("Prevents cancellation with an invalid departure date", () => {
  const booking = {
    ...upcomingBooking,
    flight: {
      ...upcomingBooking.flight,
      departureAt: "invalid-date"
    }
  };

  assert.equal(canCancelBooking(booking), false);
});
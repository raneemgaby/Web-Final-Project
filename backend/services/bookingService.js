import { randomBytes } from "node:crypto";
import pool from "../database/connection.js";
import {
  validateRequiredFields,
  validatePassengerValues
} from "../validators/passengerValidation.js";

import {
  isValidBaggageWeight,
  calculateTotalBaggagePrice,
  calculateTotalBaggageWeight
} from "../../shared/baggageCalculations.js";

function bookingError(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function convertDate(value) {
  if (!value) return null;

  const [day, month, year] = value.split("/");

  return `${year}-${month}-${day}`;
}

export async function createBooking(data, accountId) {
  const {
    flightId,
    selectedClass,
    passengers,
    passengerSelections
  } = data ?? {};

  if (!Number.isSafeInteger(flightId) || flightId <= 0) {
    throw bookingError("Invalid flight ID");
  }

  if (!["economy", "comfort", "vip"].includes(selectedClass)) {
    throw bookingError("Invalid ticket class");
  }

  if (!Array.isArray(passengers) || passengers.length === 0) {
    throw bookingError("At least one passenger is required");
  }

  if (
    !Array.isArray(passengerSelections) ||
    passengerSelections.length !== passengers.length
  ) {
    throw bookingError("Invalid passenger selections");
  }

  for (const passenger of passengers) {
    if (
      validateRequiredFields(passenger).length > 0 ||
      validatePassengerValues(passenger).length > 0
    ) {
      throw bookingError("Invalid passenger information");
    }
  }

  const seats = passengerSelections.map(
    selection => selection?.seatNumber
  );

  if (
    seats.some(seat => !/^[1-6][A-F]$/.test(seat ?? "")) ||
    new Set(seats).size !== seats.length
  ) {
    throw bookingError("Invalid or duplicate seat selection");
  }

  const baggageWeights = passengerSelections.map(
    selection => selection?.extraBaggageWeight
  );

  if (!baggageWeights.every(isValidBaggageWeight)) {
    throw bookingError("Invalid extra baggage weight");
  }

  const baggageTotal = calculateTotalBaggagePrice(
    baggageWeights
  );

  const baggageWeight = calculateTotalBaggageWeight(
    baggageWeights
  );

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const ticketResult = await client.query(
      `
        SELECT
          tc.id,
          tc.price,
          tc.seats,
          tc.meal
        FROM ticket_classes tc
        JOIN flights f ON f.id = tc.flight_id
        WHERE tc.flight_id = $1
          AND tc.class_name = $2
          AND f.departure_time > CURRENT_TIMESTAMP
        FOR UPDATE OF tc
      `,
      [flightId, selectedClass]
    );

    if (ticketResult.rows.length === 0) {
      throw bookingError("Flight or ticket class not found", 404);
    }

    const ticket = ticketResult.rows[0];

    if (ticket.seats < passengers.length) {
      throw bookingError("Not enough available seats", 409);
    }

    const occupiedResult = await client.query(
      `
        SELECT p.seat_number
        FROM passengers p
        JOIN bookings b ON b.id = p.booking_id
        WHERE b.flight_id = $1
          AND b.status = 'confirmed'
          AND p.seat_number = ANY($2::text[])
      `,
      [flightId, seats]
    );

    if (occupiedResult.rows.length > 0) {
      throw bookingError("A selected seat is already occupied", 409);
    }

    const ticketPrice = Number(ticket.price);
    const ticketTotal = ticketPrice * passengers.length;

    const totalPrice = Math.round(
      (ticketTotal + baggageTotal) * 100
    ) / 100;

    const reference = randomBytes(8)
      .toString("hex")
      .toUpperCase();

    const bookingResult = await client.query(
      `
        INSERT INTO bookings (
          booking_reference,
          flight_id,
          ticket_class_id,
          account_id,
          status,
          total_price,
          currency,
          extra_baggage_weight,
          extra_baggage_price
        )
        VALUES (
          $1, $2, $3, $4, 'pending',
          $5, 'USD', $6, $7
        )
        RETURNING id, booking_reference, status
      `,
      [
        reference,
        flightId,
        ticket.id,
        accountId,
        totalPrice,
        baggageWeight,
        baggageTotal
      ]
    );

    const booking = bookingResult.rows[0];

    for (let index = 0; index < passengers.length; index++) {
      const passenger = passengers[index];
      const selection = passengerSelections[index];

      await client.query(
        `
          INSERT INTO passengers (
            booking_id,
            title,
            gender,
            first_name,
            last_name,
            date_of_birth,
            nationality,
            passport_number,
            passport_expiry_date,
            phone,
            email,
            seat_number,
            meal_preference,
            extra_baggage_weight
          )
          VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            $8, $9, $10, $11, $12, $13, $14
          )
        `,
        [
          booking.id,
          passenger.title,
          passenger.Gender,
          passenger.FirstName,
          passenger.lastName,
          convertDate(passenger.DateOfBirth),
          passenger.Nationality,
          passenger.passportNumber,
          convertDate(passenger.PassengerExpireDate),
          passenger.phone,
          passenger.email,
          selection.seatNumber,
          selection.meal || ticket.meal,
          selection.extraBaggageWeight
        ]
      );
    }

    await client.query("COMMIT");

    return {
      id: booking.id,
      bookingReference: booking.booking_reference,
      status: booking.status,
      flightId,
      ticketClassId: ticket.id,
      ticketClass: selectedClass,
      ticketPrice,
      ticketCount: passengers.length,
      ticketTotal,
      extraBaggage: baggageWeights,
      extraBaggageWeight: baggageWeight,
      baggageTotal,
      totalPrice,
      currency: "USD"
    };

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
}
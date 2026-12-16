import { randomBytes } from "node:crypto";
import pool from "../database/connection.js";
import { validatePaymentRequest } from "../validators/paymentValidation.js";
import { calculateCoinDiscount, calculateEarnedCoins, calculateRedeemedCoins } from "../services/coinService.js";
import { updateAccountCoins } from "../data/accountRepository.js";
import { calculateTotalBaggagePrice, calculateTotalBaggageWeight } from "../../shared/baggageCalculations.js";
import { isPassengerValid } from "../../shared/passengerValidation.js";
import { calculateTotalSeatPrice } from "../../shared/seatLayout.js";
import { calculateTotalMealPrice } from "../../shared/mealOptions.js";

function generateBookingReference() {
  return randomBytes(10).toString("hex").toUpperCase();
}

function convertDate(value) {
  const [day, month, year] = value.trim().split("/");
  return `${year}-${month}-${day}`;
}

export async function processPayment(req, res, next) {
  const errors = validatePaymentRequest(req.body);

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: "Payment validation failed", errors });
  }

  const { requestId, flightId, ticketClass, passengers, selectedSeats, selectedMeals, extraBaggage, paymentToken, useCoins } = req.body;

  const account = req.account;
  const ticketCount = passengers.length;

  if (paymentToken !== "demo_payment_success") {
    return res.status(402).json({ message: "Payment declined. Please try again.", status: "failed" });
  }

  if (useCoins && !account) {
    return res.status(403).json({ message: "Sign in to use Cloud Coins." });
  }

  let client;

  try {
    client = await pool.connect();
    await client.query("BEGIN");
    const existingPayment = await client.query( `SELECT id FROM bookings WHERE payment_id = $1`, [requestId] );

    if (existingPayment.rows.length > 0) {
      await client.query("ROLLBACK");
      return res.status(409).json({ message: "This payment has already been completed." });
    }

    const flightResult = await client.query(
      `SELECT id, departure_time, arrival_time
       FROM flights
       WHERE id = $1
         AND departure_time > CURRENT_TIMESTAMP
       FOR UPDATE`,
      [flightId]
    );

    if (flightResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Flight is unavailable or has already departed." });
    }

    const flight = flightResult.rows[0];
    const arrivalDate = new Date(flight.arrival_time);
    arrivalDate.setHours(0, 0, 0, 0);

    if ( passengers.some(passenger => !isPassengerValid(passenger, arrivalDate) ) ) {
      await client.query("ROLLBACK");
      return res.status(400).json({ message: "Passenger information or passport expiry is invalid." });
    }

    const classResult = await client.query(
      `SELECT id, price, seats
       FROM ticket_classes
       WHERE flight_id = $1
         AND class_name = $2
       FOR UPDATE`,
      [flightId, ticketClass]
    );

    if (classResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Selected ticket class is unavailable." });
    }

    const selectedClass = classResult.rows[0];
    if (selectedClass.seats < ticketCount) {
      await client.query("ROLLBACK");
      return res.status(409).json({ message: "Not enough tickets are available." });
    }

    const occupiedSeats = await client.query(
      `SELECT p.seat_number
       FROM passengers p
       JOIN bookings b ON b.id = p.booking_id
       WHERE b.flight_id = $1
         AND b.status IN ('pending', 'confirmed', 'completed')
         AND p.seat_number = ANY($2::text[])`,
      [flightId, selectedSeats]
    );

    if (occupiedSeats.rows.length > 0) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        message: "One or more selected seats are already occupied."
      });
    }

    const ticketPrice = Number(selectedClass.price);
    const ticketTotal = ticketPrice * ticketCount;

    const baggageTotal = calculateTotalBaggagePrice(extraBaggage);

    const baggageWeight = calculateTotalBaggageWeight(extraBaggage);

    const seatTotal = calculateTotalSeatPrice(selectedSeats);

    const mealTotal= calculateTotalMealPrice(selectedMeals);

    const totalPayment = Math.round( (ticketTotal + baggageTotal + seatTotal+mealTotal) * 100 ) / 100;

    const discountAmount = calculateCoinDiscount( totalPayment, useCoins );

    const finalPayment = Math.round( (totalPayment - discountAmount) * 100 ) / 100;

    let earnedCoins = 0;
    let redeemedCoins = 0;
    let updatedCoinBalance = null;

    if (account) {
      earnedCoins = calculateEarnedCoins(ticketCount);
      redeemedCoins = calculateRedeemedCoins(useCoins);

      updatedCoinBalance = await updateAccountCoins( account.id, redeemedCoins, earnedCoins, client );

      if (updatedCoinBalance === null) {
        await client.query("ROLLBACK");
        return res.status(403).json({ message: "Unable to update coins. Check your coin balance." });
      }
    }

    const bookingReference = generateBookingReference();
    const bookingResult = await client.query(
      `INSERT INTO bookings (
        booking_reference,
        flight_id,
        ticket_class_id,
        account_id,
        status,
        total_price,
        currency,
        extra_baggage_weight,
        extra_baggage_price,
        payment_id,
        paid_at,
        discount_amount
      )
      VALUES (
        $1, $2, $3, $4, 'confirmed',
        $5, 'USD', $6, $7, $8,
        CURRENT_TIMESTAMP, $9
      )
      RETURNING id`,
      [
        bookingReference,
        flightId,
        selectedClass.id,
        account?.id ?? null,
        finalPayment,
        baggageWeight,
        baggageTotal,
        requestId,
        discountAmount
      ]
    );

    const bookingId = bookingResult.rows[0].id;

    for (let index = 0; index < passengers.length; index++) {
      const passenger = passengers[index];

      await client.query(
        `INSERT INTO passengers (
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
        )`,
        [
          bookingId,
          passenger.title.trim(),
          passenger.Gender.trim(),
          passenger.FirstName.trim(),
          passenger.lastName.trim(),
          convertDate(passenger.DateOfBirth),
          passenger.Nationality.trim(),
          passenger.passportNumber.trim(),
          convertDate(passenger.PassengerExpireDate),
          passenger.phone.trim(),
          passenger.email.trim(),
          selectedSeats[index],
          selectedMeals[index] || null,
          extraBaggage[index]
        ]
      );
    }

    await client.query(
      `UPDATE ticket_classes
       SET seats = seats - $1
       WHERE id = $2`,
      [ticketCount, selectedClass.id]
    );

    await client.query("COMMIT");
    return res.status(200).json({ message: "Demo payment successful", status: "success", paymentId: requestId, bookingId, bookingReference, ticketTotal, baggageTotal, 
      seatTotal,mealTotal ,originalAmount: totalPayment,discountAmount, amount: finalPayment, currency: "USD", earnedCoins, redeemedCoins, updatedCoinBalance });
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK");
    }

    if ( error.code === "23505" && error.constraint === "bookings_payment_id_key" ) {
      return res.status(409).json({ message: "This payment has already been completed." });
    }
    return next(error);
  } finally {
    if (client) {
      client.release();
    }
  }
}
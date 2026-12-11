import express from "express";
import pool from "../database/connection.js";
import { createBooking } from "../services/bookingService.js";
import { requireAuth } from "../middleware/authMiddleware.js";
const router = express.Router();
router.post("/", requireAuth, async (req, res) => {
  try {
    const booking = await createBooking(
      req.body,
      req.account.id
    );

    return res.status(201).json({
      message: "Booking created successfully",
      booking
    });

  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({
        message: error.message
      });
    }

    console.error("Booking creation error:", error.message);

    return res.status(500).json({
      message: "Unable to create booking"
    });
  }
});

const bookingQuery = `
  SELECT
    b.id,
    b.booking_reference AS "bookingReference",
    b.status,
    b.total_price::float AS "totalPrice",
    b.currency,
    b.cancellation_protection AS "cancellationProtection",
    b.refund_amount::float AS "refundAmount",
    b.cancelled_at AS "cancelledAt",
    b.created_at AS "createdAt",

    INITCAP(tc.class_name) AS "ticketClass",

    jsonb_build_object(
      'id', f.id,
      'airline', al.name,
      'flightNumber', f.flight_number,
      'duration', f.duration,
      'stops', f.stops,
      'aircraft', f.aircraft,
      'departureAt', f.departure_time,
      'arrivalAt', f.arrival_time,

      'departure', jsonb_build_object(
        'city', departure.city,
        'airport', departure.code,
        'time', TO_CHAR(
          f.departure_time AT TIME ZONE departure.timezone,
          'HH24:MI'
        ),
        'date', TO_CHAR(
          f.departure_time AT TIME ZONE departure.timezone,
          'YYYY-MM-DD'
        )
      ),

      'arrival', jsonb_build_object(
        'city', arrival.city,
        'airport', arrival.code,
        'time', TO_CHAR(
          f.arrival_time AT TIME ZONE arrival.timezone,
          'HH24:MI'
        ),
        'date', TO_CHAR(
          f.arrival_time AT TIME ZONE arrival.timezone,
          'YYYY-MM-DD'
        )
      )
    ) AS flight,

    jsonb_build_object(
      'cabin', tc.cabin_baggage,
      'checked', tc.checked_baggage,
      'extra', b.extra_baggage_weight
    ) AS baggage,

    tc.meal,

    COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'id', p.id,
            'firstName', p.first_name,
            'lastName', p.last_name,
            'seat', p.seat_number
          )
          ORDER BY p.id
        )
        FROM passengers p
        WHERE p.booking_id = b.id
      ),
      '[]'::jsonb
    ) AS passengers

  FROM bookings b

  JOIN flights f
    ON b.flight_id = f.id

  JOIN airlines al
    ON f.airline_id = al.id

  JOIN airports departure
    ON f.departure_airport_id = departure.id

  JOIN airports arrival
    ON f.arrival_airport_id = arrival.id

  JOIN ticket_classes tc
    ON b.ticket_class_id = tc.id
    AND tc.flight_id = f.id
`;

function isValidId(value) {
  const id = Number(value);

  return (
    /^\d+$/.test(value) &&
    Number.isInteger(id) &&
    id > 0 &&
    id <= 2147483647
  );
}

// GET ALL DEMO BOOKINGS

router.get("/", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `
        ${bookingQuery}

        WHERE b.account_id = $1
          AND b.status <> 'pending'

        ORDER BY f.departure_time ASC
      `,
      [req.account.id]
    );

    res.json({
      total: result.rows.length,
      bookings: result.rows
    });

  } catch (error) {
    console.error("Bookings error:", error.message);

    res.status(500).json({
      error: "Failed to retrieve bookings"
    });
  }
});

// GET ONE BOOKING

router.get("/:id", requireAuth, async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        error: "Invalid booking ID"
      });
    }

    const id = Number(req.params.id);

    const result = await pool.query(
      `
        ${bookingQuery}

        WHERE b.id = $1
          AND b.account_id = $2
      `,
      [id, req.account.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Booking not found"
      });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error("Booking details error:", error.message);

    res.status(500).json({
      error: "Failed to retrieve booking details"
    });
  }
});

// GET BOOKING PASSENGERS

router.get("/:id/passengers", requireAuth, async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        error: "Invalid booking ID"
      });
    }

    const id = Number(req.params.id);

    const result = await pool.query(
      `
        ${bookingQuery}

        WHERE b.id = $1
          AND b.account_id = $2
      `,
      [id, req.account.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Booking not found"
      });
    }

    const booking = result.rows[0];

    res.json({
      bookingId: booking.id,
      bookingReference: booking.bookingReference,
      total: booking.passengers.length,
      passengers: booking.passengers
    });

  } catch (error) {
    console.error("Passengers error:", error.message);

    res.status(500).json({
      error: "Failed to retrieve passengers"
    });
  }
});
// CANCEL BOOKING

// CANCEL BOOKING

router.delete("/:id", requireAuth, async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      error: "Invalid booking ID"
    });
  }

  const id = Number(req.params.id);
  let client;

  try {
    client = await pool.connect();

    await client.query("BEGIN");

    const existing = await client.query(
      `
        SELECT
          b.id,
          b.status,
          b.ticket_class_id,
          b.paid_at,
          f.departure_time <= CURRENT_TIMESTAMP
            AS "hasDeparted"
        FROM bookings b
        JOIN flights f ON b.flight_id = f.id
        WHERE b.id = $1
          AND b.account_id = $2
        FOR UPDATE OF b
      `,
      [id, req.account.id]
    );

    if (existing.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        error: "Booking not found"
      });
    }

    const booking = existing.rows[0];

    if (booking.status === "cancelled") {
      await client.query("ROLLBACK");

      return res.status(409).json({
        error: "Booking is already cancelled"
      });
    }

    if (booking.status === "completed") {
      await client.query("ROLLBACK");

      return res.status(409).json({
        error: "Completed bookings cannot be cancelled"
      });
    }

    if (booking.hasDeparted) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        error: "The flight has already departed"
      });
    }

    if (booking.status !== "confirmed" || !booking.paid_at) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        error: "Booking cannot be cancelled"
      });
    }

    const passengerResult = await client.query(
      `
        SELECT COUNT(*)::int AS total
        FROM passengers
        WHERE booking_id = $1
      `,
      [id]
    );

    const passengerCount = passengerResult.rows[0].total;

    if (passengerCount < 1) {
      throw new Error("Booking has no passengers");
    }

    const result = await client.query(
      `
        UPDATE bookings
        SET
          status = 'cancelled',
          refund_amount = CASE
            WHEN cancellation_protection
              THEN ROUND(total_price * 0.80, 2)
            ELSE 0
          END,
          cancelled_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
          AND account_id = $2
          AND status = 'confirmed'
        RETURNING
          id,
          booking_reference AS "bookingReference",
          status,
          total_price::float AS "totalPrice",
          currency,
          refund_amount::float AS "refundAmount",
          cancelled_at AS "cancelledAt"
      `,
      [id, req.account.id]
    );

    if (result.rows.length === 0) {
      throw new Error("Booking cancellation failed");
    }

    await client.query(
      `
        UPDATE ticket_classes
        SET seats = seats + $1
        WHERE id = $2
      `,
      [passengerCount, booking.ticket_class_id]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      message: "Booking cancelled successfully",
      booking: result.rows[0]
    });

  } catch (error) {
    if (client) {
      await client.query("ROLLBACK");
    }

    console.error("Cancellation error:", error.message);

    return res.status(500).json({
      error: "Failed to cancel booking"
    });

  } finally {
    if (client) {
      client.release();
    }
  }
});

// VERIFY DIGITAL TICKET

router.get("/verify/:reference", async (req, res) => {
  try {
    const reference = req.params.reference
      .trim()
      .toUpperCase();

    if (!/^[A-Z0-9]{6,20}$/.test(reference)) {
      return res.status(400).json({
        error: "Invalid booking reference"
      });
    }

    const result = await pool.query(
      `
        SELECT
          b.booking_reference AS "bookingReference",

          CASE
            WHEN b.status = 'cancelled'
              THEN 'cancelled'
            WHEN b.status = 'completed'
              OR f.arrival_time <= CURRENT_TIMESTAMP
              THEN 'completed'
            WHEN f.departure_time <= CURRENT_TIMESTAMP
              THEN 'departed'
            ELSE b.status
          END AS status,

          al.name AS airline,
          f.flight_number AS "flightNumber",

          departure.code AS "departureAirport",
          departure.city AS "departureCity",

          arrival.code AS "arrivalAirport",
          arrival.city AS "arrivalCity",

          TO_CHAR(
            f.departure_time AT TIME ZONE departure.timezone,
            'YYYY-MM-DD'
          ) AS "departureDate",

          TO_CHAR(
            f.departure_time AT TIME ZONE departure.timezone,
            'HH24:MI'
          ) AS "departureTime",

          TO_CHAR(
            f.arrival_time AT TIME ZONE arrival.timezone,
            'HH24:MI'
          ) AS "arrivalTime",

          INITCAP(tc.class_name) AS "ticketClass"

        FROM bookings b

        JOIN flights f
          ON b.flight_id = f.id

        JOIN airlines al
          ON f.airline_id = al.id

        JOIN airports departure
          ON f.departure_airport_id = departure.id

        JOIN airports arrival
          ON f.arrival_airport_id = arrival.id

        JOIN ticket_classes tc
          ON b.ticket_class_id = tc.id
          AND tc.flight_id = f.id

        WHERE b.booking_reference = $1
          AND b.paid_at IS NOT NULL
          AND b.status IN ('confirmed', 'completed', 'cancelled')
      `,
      [reference]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Ticket not found"
      });
    }

    res.set("Cache-Control", "no-store");

    res.json(result.rows[0]);

  } catch (error) {
    console.error("Ticket verification error:", error.message);

    res.status(500).json({
      error: "Unable to verify ticket"
    });
  }
});

export default router;

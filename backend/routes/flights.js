import express from "express";
import pool from "../database/connection.js";
import { validateFlightSearch } from "../middleware/validateFlightSearch.js";
const router = express.Router();
const flightQuery = `
  SELECT
    f.id,
    f.flight_number AS "flightNumber",
    al.name AS airline,
    al.logo,

    //  Build departure and arrival objects with local times.
    jsonb_build_object(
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
    ) AS departure,

    jsonb_build_object(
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
    ) AS arrival,

    f.duration,
    f.stops,
    f.aircraft,

    CASE
      WHEN stopover.id IS NULL THEN NULL
      ELSE jsonb_build_object(
        'city', stopover.city,
        'airport', stopover.code,
        'country', stopover.country
      )
    END AS stopover,

    f.layover_minutes AS "layoverMinutes",

    jsonb_build_object(
      'wifi', f.wifi,
      'entertainment', f.entertainment,
      'usbCharging', f.usb_charging
    ) AS services,

    jsonb_object_agg(
      tc.class_name,
      jsonb_build_object(
        'price', tc.price,
        'seats', tc.seats,
        'cabinBaggage', tc.cabin_baggage,
        'checkedBaggage', tc.checked_baggage,
        'meal', tc.meal,
        'wifiIncluded', tc.wifi_included,
        'refundable', tc.refundable,
        'priorityBoarding', tc.priority_boarding
      )
    ) AS classes

  FROM flights AS f

  JOIN airlines AS al
    ON f.airline_id = al.id

  JOIN airports AS departure
    ON f.departure_airport_id = departure.id

  JOIN airports AS arrival
    ON f.arrival_airport_id = arrival.id

  LEFT JOIN airports AS stopover
    ON f.stopover_airport_id = stopover.id

  JOIN ticket_classes AS tc
    ON f.id = tc.flight_id
`;

const groupQuery = `
  GROUP BY
    f.id,
    al.id,
    departure.id,
    arrival.id,
    stopover.id
`;

router.get("/", validateFlightSearch, async (req, res) => {
  try {
    const {
      from,
      to,
      date,
      passengerCount,
      ticketClass
    } = req.flightSearch;
    // SQL,input
    const conditions = [];
    const values = [];

    if (from) {
      values.push(from);

      conditions.push(
        `departure.code = $${values.length}`
      );
    }

    if (to) {
      values.push(to);

      conditions.push(
        `arrival.code = $${values.length}`
      );
    }

    if (date) {
      values.push(date);

      conditions.push(`
        (f.departure_time AT TIME ZONE departure.timezone)::date
        = $${values.length}::date
      `);
    }

    values.push(passengerCount);

    const seatCondition = `
      available.seats >= $${values.length}
    `;

    let classCondition = "";

    if (ticketClass) {
      values.push(ticketClass);

      classCondition = `
        AND available.class_name = $${values.length}
      `;
    }
    // Find flights with enough seats in a suitable class.
    conditions.push(`
      EXISTS (
        SELECT 1
        FROM ticket_classes AS available
        WHERE available.flight_id = f.id
        AND ${seatCondition}
        ${classCondition}
      )
    `);
    // combines all parts of SQL
    const query = `
      ${flightQuery}

      WHERE ${conditions.join(" AND ")}

      ${groupQuery}
      // from earlier to later departure times.
      ORDER BY f.departure_time ASC
    `;
    // Execute the search query and return matching flights.
    const result = await pool.query(query, values);

    res.json({
      total: result.rows.length,
      flights: result.rows
    });

  } catch (error) {
    console.error("Flight search error:", error.message);

    res.status(500).json({
      error: "Failed to retrieve flights"
    });
  }
});
router.get("/tracking/:flightNumber", async (req, res) => {
  try {
    const flightNumber = req.params.flightNumber
      .replace(/\s/g, "")
      .toUpperCase();

    const pattern =
      /^(?:[A-Z]{2}|[A-Z][0-9]|[0-9][A-Z])[0-9]{1,5}$/;

    if (!pattern.test(flightNumber)) {
      return res.status(400).json({
        error: "Invalid flight number"
      });
    }

    const query = `
      ${flightQuery}
      // Find flights using a normalized flight number.
      WHERE UPPER(
        REGEXP_REPLACE(
          f.flight_number,
          '[[:space:]]',
          '',
          'g'
        )
      ) = $1

      ${groupQuery}

      ORDER BY f.departure_time ASC
    `;

    const result = await pool.query(query, [flightNumber]);

    res.json({
      total: result.rows.length,
      flights: result.rows
    });

  } catch (error) {
    console.error(
      "Flight tracking error:",
      error.message
    );

    res.status(500).json({
      error: "Failed to retrieve flight information"
    });
  }
});
// Retrieve occupied seats for a specific flight.
router.get("/:id/seats", async (req, res) => {
  try {
    const id = Number(req.params.id);
    // Retrieve occupied seats for a specific flight.
    if (
      !/^\d+$/.test(req.params.id) ||
      !Number.isInteger(id) ||
      id < 1 ||
      id > 2147483647
    ) {
      return res.status(400).json({
        error: "Invalid flight ID"
      });
    }
    // Return 404 if the requested flight does not exist.
    const flightResult = await pool.query(
      "SELECT id FROM flights WHERE id = $1",
      [id]
    );

    if (flightResult.rows.length === 0) {
      return res.status(404).json({
        error: "Flight not found"
      });
    }
    // Retrieve unique seats from active and completed bookings.
    const result = await pool.query(
      `SELECT DISTINCT p.seat_number
       FROM passengers AS p
       JOIN bookings AS b
         ON p.booking_id = b.id
       WHERE b.flight_id = $1
         AND b.status IN (
           'pending',
           'confirmed',
           'completed'
         )
         AND p.seat_number IS NOT NULL
       ORDER BY p.seat_number`,
      [id]
    );

    res.set("Cache-Control", "no-store");

    res.json({
      flightId: id,
      occupiedSeats: result.rows.map(
        row => row.seat_number
      )
    });
  } catch (error) {
    console.error(
      "Occupied seats error:",
      error.message
    );

    res.status(500).json({
      error: "Failed to retrieve occupied seats"
    });
  }
});

router.get("/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (
        !/^\d+$/.test(req.params.id) ||
        !Number.isInteger(id) ||
        id < 1 ||
        id > 2147483647
      ) {
        return res.status(400).json({
          error: "Invalid flight ID"
        });
      }

      const flightResult = await pool.query(
        "SELECT id FROM flights WHERE id = $1",
        [id]
      );

      if (flightResult.rows.length === 0) {
        return res.status(404).json({
          error: "Flight not found"
        });
      }

      const result = await pool.query(
        `SELECT DISTINCT p.seat_number
        FROM passengers AS p
        JOIN bookings AS b
          ON p.booking_id = b.id
        WHERE b.flight_id = $1
          AND b.status IN (
            'pending',
            'confirmed',
            'completed'
          )
          AND p.seat_number IS NOT NULL
        ORDER BY p.seat_number`,
        [id]
      );

      res.set("Cache-Control", "no-store");

      res.json({
        flightId: id,
        occupiedSeats: result.rows.map(
          row => row.seat_number
        )
      });
    } catch (error) {
      console.error(
        "Occupied seats error:",
        error.message
      );

      res.status(500).json({
        error: "Failed to retrieve occupied seats"
      });
    }
  });
  try {
    const id = Number(req.params.id);

    if (
      !/^\d+$/.test(req.params.id) ||
      !Number.isInteger(id) ||
      id < 1 ||
      id > 2147483647
    ) {
      return res.status(400).json({
        error: "Invalid flight ID"
      });
    }

    const query = `
      ${flightQuery}

      WHERE f.id = $1

      ${groupQuery}
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Flight not found"
      });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error("Flight details error:", error.message);

    res.status(500).json({
      error: "Failed to retrieve flight details"
    });
  }
;

export default router;
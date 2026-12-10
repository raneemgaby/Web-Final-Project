import express from "express";
import pool from "../database/connection.js";
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const { from, to, date, class: ticketClass } = req.query;

    const conditions = [];
    const values = [];

    if (from) {
      values.push(from.toUpperCase());
      conditions.push(`departure.code = $${values.length}`);
    }

    if (to) {
      values.push(to.toUpperCase());
      conditions.push(`arrival.code = $${values.length}`);
    }

    if (date) {
      values.push(date);
      conditions.push(
        `(f.departure_time AT TIME ZONE departure.timezone)::date = $${values.length}::date`
      );
    }

    if (ticketClass) {
      const allowedClasses = ["economy", "comfort", "vip"];

      if (!allowedClasses.includes(ticketClass.toLowerCase())) {
        return res.status(400).json({
          error: "Invalid ticket class"
        });
      }

      values.push(ticketClass.toLowerCase());

      conditions.push(`
        EXISTS (
          SELECT 1
          FROM ticket_classes AS available
          WHERE available.flight_id = f.id
          AND available.class_name = $${values.length}
          AND available.seats > 0
        )
      `);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const query = `
      SELECT
        f.id,
        f.flight_number AS "flightNumber",
        al.name AS airline,
        al.logo,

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

        f.layover_minutes,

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

      ${whereClause}

      GROUP BY
        f.id,
        al.id,
        departure.id,
        arrival.id,
        stopover.id

      ORDER BY f.departure_time ASC
    `;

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

export default router;
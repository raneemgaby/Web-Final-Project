import pool from "./connection.js";
import {
  calculateDistance,
  randomInteger
} from "./flightGeneratorUtils.js";
const TOTAL_FLIGHTS = 10000;
const GENERATION_PATTERN = "cloud-flight-dec21-26-%";
const ticketClasses = [
  {
    name: "economy",
    priceMultiplier: 1,
    cabinBaggage: 8,
    checkedBaggage: 23,
    meal: "Standard meal",
    refundable: false,
    priorityBoarding: false,
    wifiMultiplier: false,
    minSeats: 30,
    maxSeats: 30
  },
  {
    name: "comfort",
    priceMultiplier: 1.65,
    cabinBaggage: 10,
    checkedBaggage: 30,
    meal: "Premium meal",
    refundable: false,
    priorityBoarding: true,
    wifiMultiplier: true,
    minSeats: 24,
    maxSeats: 24
  },
  {
    name: "vip",
    priceMultiplier: 2.5,
    cabinBaggage: 12,
    checkedBaggage: 40,
    meal: "Premium menu",
    refundable: true,
    priorityBoarding: true,
    wifiMultiplier: true,
    minSeats: 18,
    maxSeats: 18
  }
];

function calculateTicketPrice(distance, stops, multiplier) {
  const basePrice = 45 + distance * 0.09;

  const stopoverMultiplier = stops > 0 ? 1.08 : 1;

  const variation = 0.95 + Math.random() * 0.10;

  return Number(
    (
      basePrice *
      stopoverMultiplier *
      multiplier *
      variation
    ).toFixed(2)
  );
}

async function seedTicketClasses() {
  let client;

  try {
    client = await pool.connect();

    await client.query("BEGIN");

    const result = await client.query(
      `
      SELECT
        f.id,
        f.stops,
        f.wifi,
        departure.latitude AS departure_latitude,
        departure.longitude AS departure_longitude,
        arrival.latitude AS arrival_latitude,
        arrival.longitude AS arrival_longitude
      FROM flights AS f
      JOIN airports AS departure
        ON f.departure_airport_id = departure.id
      JOIN airports AS arrival
        ON f.arrival_airport_id = arrival.id
      WHERE f.generation_key LIKE $1
      ORDER BY f.id
      `,
      [GENERATION_PATTERN]
    );

    if (result.rows.length !== TOTAL_FLIGHTS) {
      throw new Error(
        `Expected ${TOTAL_FLIGHTS} generated flights, found ${result.rows.length}`
      );
    }

    let insertedClasses = 0;
    let processedFlights = 0;

    for (const flight of result.rows) {
      const from = {
        latitude: Number(flight.departure_latitude),
        longitude: Number(flight.departure_longitude)
      };

      const to = {
        latitude: Number(flight.arrival_latitude),
        longitude: Number(flight.arrival_longitude)
      };

      const distance = calculateDistance(from, to);

      for (const ticket of ticketClasses) {
        const price = calculateTicketPrice(
          distance,
          flight.stops,
          ticket.priceMultiplier
        );

        const seats = randomInteger(
          ticket.minSeats,
          ticket.maxSeats
        );

        const wifiIncluded =
          Boolean(flight.wifi) &&
          ticket.wifiMultiplier;

        const insertResult = await client.query(
          `
          INSERT INTO ticket_classes (
            flight_id,
            class_name,
            price,
            seats,
            cabin_baggage,
            checked_baggage,
            meal,
            wifi_included,
            refundable,
            priority_boarding
          )
          VALUES (
            $1, $2, $3, $4, $5,
            $6, $7, $8, $9, $10
          )
          ON CONFLICT (flight_id, class_name)
          DO NOTHING
          `,
          [
            flight.id,
            ticket.name,
            price,
            seats,
            ticket.cabinBaggage,
            ticket.checkedBaggage,
            ticket.meal,
            wifiIncluded,
            ticket.refundable,
            ticket.priorityBoarding
          ]
        );

        insertedClasses += insertResult.rowCount;
      }
    }

    const countResult = await client.query(`
      SELECT COUNT(*) AS total
      FROM ticket_classes AS tc
      JOIN flights AS f ON tc.flight_id = f.id
      WHERE f.generation_key LIKE $1
    `,
    [GENERATION_PATTERN]
  );

    await client.query("COMMIT");

    console.log("Ticket class generation completed");
    console.log("Generated flights:", result.rows.length);
    console.log("New ticket classes:", insertedClasses);
    console.log(
      "Total ticket classes:",
      countResult.rows[0].total
    );

  } catch (error) {
    if (client) {
      await client.query("ROLLBACK");
    }

    console.error(
      "Ticket class generation failed:",
      error
    );

    process.exitCode = 1;

  } finally {
    if (client) {
      client.release();
    }

    await pool.end();
  }
}

seedTicketClasses();
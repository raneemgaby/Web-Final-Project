import pool from "./connection.js";
import {
  calculateDistance,
  selectStopover,
  calculateFlightDuration,
  randomInteger,
  randomItem,
  selectAircraft
} from "./flightGeneratorUtils.js";

const TOTAL_FLIGHTS = 10000;
const START_DATE = "2026-12-21";
const END_DATE = "2026-12-26";
const GENERATION_PREFIX = "cloud-flight-dec21-26";

function generateDates() {
  const dates = [];

  const currentDate = new Date(
    `${START_DATE}T00:00:00Z`
  );

  const endDate = new Date(
    `${END_DATE}T00:00:00Z`
  );

  while (currentDate <= endDate) {
    dates.push(
      currentDate.toISOString().split("T")[0]
    );

    currentDate.setUTCDate(
      currentDate.getUTCDate() + 1
    );
  }

  return dates;
}

function generateAirportPairs(airports) {
  const pairs = [];

  for (const from of airports) {
    for (const to of airports) {
      if (from.country === to.country) {
        continue;
      }

      pairs.push({
        from,
        to
      });
    }
  }

  return pairs;
}

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInteger(0, i);

    [result[i], result[j]] = [
      result[j],
      result[i]
    ];
  }

  return result;
}

function generateRoutes(airports) {
  const dates = generateDates();
  const pairs = generateAirportPairs(airports);
  const routes = [];

  const dailyMinimum = pairs.length;

  const dailyTarget = Math.floor(
    TOTAL_FLIGHTS / dates.length
  );

  const remainingFlights =
    TOTAL_FLIGHTS % dates.length;

  if (dailyTarget < dailyMinimum) {
    throw new Error(
      "Not enough flights to cover all daily routes"
    );
  }

  for (let dayIndex = 0; dayIndex < dates.length; dayIndex++) {
    const date = dates[dayIndex];

    const target =
      dailyTarget +
      (dayIndex < remainingFlights ? 1 : 0);

    const dailyRoutes = pairs.map((pair) => ({
      ...pair,
      date,
      sequence: 1
    }));

    const popularAirports = new Set([
      "IST",
      "LHR",
      "JFK",
      "CDG",
      "FRA",
      "DXB",
      "HND",
      "FCO",
      "MAD"
    ]);

    const popularPairs = shuffle(
      pairs.filter((pair) =>
        popularAirports.has(pair.from.code) &&
        popularAirports.has(pair.to.code)
      )
    );

    const popularKeys = new Set(
      popularPairs.map(
        (pair) => `${pair.from.code}-${pair.to.code}`
      )
    );

    const otherPairs = shuffle(
      pairs.filter((pair) =>
        !popularKeys.has(
          `${pair.from.code}-${pair.to.code}`
        )
      )
    );

    const extraPairs = [
      ...popularPairs,
      ...otherPairs
    ];

    let extraIndex = 0;

    while (
      dailyRoutes.length < target &&
      extraIndex < extraPairs.length
    ) {
      dailyRoutes.push({
        ...extraPairs[extraIndex],
        date,
        sequence: 2
      });

      extraIndex++;
    }

    if (dailyRoutes.length !== target) {
      throw new Error(
        `Unable to generate ${target} flights for ${date}`
      );
    }

    routes.push(...dailyRoutes);

    console.log(
      `${date}: ${dailyRoutes.length} planned flights`
    );
  }

  return routes;
}

function generateDepartureTime(date, sequence) {
  const hour = sequence === 1
    ? randomInteger(0, 11)
    : randomInteger(12, 23);

  const minute = randomItem([
    0,
    15,
    30,
    45
  ]);

  const formattedHour = String(hour).padStart(2, "0");

  const formattedMinute = String(minute).padStart(2, "0");

  return `${date} ${formattedHour}:${formattedMinute}:00`;
}

async function insertFlight(
  client,
  route,
  airports,
  airlines,
  index
) {
  const {
    from,
    to,
    date,
    sequence
  } = route;

  const distance = calculateDistance(from, to);

  const airline = randomItem(airlines);

  const stopover =
    distance > 3000 && Math.random() < 0.5
      ? selectStopover(from, to, airports)
      : null;

  const stops = stopover ? 1 : 0;

  const layoverMinutes = stopover
    ? randomInteger(2, 5) * 60
    : 0;

  const duration = calculateFlightDuration(
    from,
    to,
    stopover,
    layoverMinutes
  );

  const departureTime = generateDepartureTime(
    date,
    sequence
  );

  const flightNumber =
    `${airline.code} ${20000 + index}`;

  const aircraftDistance = stopover
    ? Math.max(
        calculateDistance(from, stopover),
        calculateDistance(stopover, to)
      )
    : distance;

  const aircraft = selectAircraft(aircraftDistance);

  const wifi = Math.random() < 0.7;

  const entertainment =
    distance > 3000 || Math.random() < 0.4;

  const usbCharging = Math.random() < 0.85;

  const generationKey =
    `${GENERATION_PREFIX}-${date}-${from.code}-${to.code}-${sequence}`;

  const result = await client.query(
    `
    INSERT INTO flights (
      airline_id,
      flight_number,
      departure_airport_id,
      arrival_airport_id,
      departure_time,
      arrival_time,
      duration,
      stops,
      aircraft,
      wifi,
      entertainment,
      usb_charging,
      stopover_airport_id,
      layover_minutes,
      generation_key
    )
    VALUES (
      $1,
      $2,
      $3,
      $4,
      $5::timestamp AT TIME ZONE $6::text,
      ($5::timestamp AT TIME ZONE $6::text)
        + ($7::integer * INTERVAL '1 minute'),
      $7,
      $8,
      $9,
      $10,
      $11,
      $12,
      $13,
      $14,
      $15
    )
    ON CONFLICT (generation_key)
    DO NOTHING
    `,
    [
      airline.id,
      flightNumber,
      from.id,
      to.id,
      departureTime,
      from.timezone,
      duration,
      stops,
      aircraft,
      wifi,
      entertainment,
      usbCharging,
      stopover?.id ?? null,
      layoverMinutes,
      generationKey
    ]
  );

  return result.rowCount;
}

async function seedFlights() {
  let client;

  try {
    client = await pool.connect();

    await client.query("BEGIN");

    const airportResult = await client.query(
      "SELECT * FROM airports ORDER BY id"
    );

    const airlineResult = await client.query(
      "SELECT * FROM airlines ORDER BY id"
    );

    const airports = airportResult.rows;
    const airlines = airlineResult.rows;

    if (airports.length !== 36) {
      throw new Error(
        `Expected 36 airports, found ${airports.length}`
      );
    }

    if (airlines.length === 0) {
      throw new Error("No airlines found");
    }

    const countries = new Set(
      airports.map((airport) => airport.country)
    );

    if (countries.size !== 18) {
      throw new Error(
        `Expected 18 countries, found ${countries.size}`
      );
    }

    for (const airport of airports) {
      if (
        airport.latitude == null ||
        airport.longitude == null ||
        !airport.timezone
      ) {
        throw new Error(
          `Missing airport information: ${airport.code}`
        );
      }
    }

    console.log("Starting flight generation...");
    console.log("Start date:", START_DATE);
    console.log("End date:", END_DATE);
    console.log("Target flights:", TOTAL_FLIGHTS);

    const existingResult = await client.query(
      `
      SELECT COUNT(*) AS total
      FROM flights
      WHERE generation_key LIKE $1
      `,
      [`${GENERATION_PREFIX}-%`]
    );

    const existingFlights = Number(
      existingResult.rows[0].total
    );

    if (existingFlights === TOTAL_FLIGHTS) {
      await client.query("COMMIT");

      console.log("Flights already generated");
      console.log("Total flights:", existingFlights);

      return;
    }

    if (existingFlights > 0) {
      throw new Error(
        "Incomplete existing schedule. Check the database before regenerating."
      );
    }

    const routes = generateRoutes(airports);

    if (routes.length !== TOTAL_FLIGHTS) {
      throw new Error(
        `Expected ${TOTAL_FLIGHTS} routes, found ${routes.length}`
      );
    }

    const deleteResult = await client.query(`
      DELETE FROM flights AS f
      WHERE (
        f.generation_key ~ '^cloud-flight-[0-9]+$'
        OR f.generation_key LIKE 'cloud-flight-dec2026-%'
      )
      AND NOT EXISTS (
        SELECT 1
        FROM bookings AS b
        WHERE b.flight_id = f.id
      )
    `);

    console.log(
      "Removed old unbooked flights:",
      deleteResult.rowCount
    );

    let insertedFlights = 0;

    for (let i = 0; i < routes.length; i++) {
      insertedFlights += await insertFlight(
        client,
        routes[i],
        airports,
        airlines,
        i + 1
      );

      if ((i + 1) % 500 === 0) {
        console.log(
          `Processed ${i + 1}/${routes.length} flights`
        );
      }
    }

    const result = await client.query(
      `
      SELECT COUNT(*) AS total
      FROM flights
      WHERE generation_key LIKE $1
      `,
      [`${GENERATION_PREFIX}-%`]
    );

    const total = Number(result.rows[0].total);

    if (total !== TOTAL_FLIGHTS) {
      throw new Error(
        `Expected ${TOTAL_FLIGHTS} flights, found ${total}`
      );
    }

    await client.query("COMMIT");

    console.log("Flight generation completed");
    console.log("Countries:", countries.size);
    console.log("Airports:", airports.length);
    console.log("Days:", generateDates().length);
    console.log("New flights:", insertedFlights);
    console.log("Total generated flights:", total);

  } catch (error) {
    if (client) {
      await client.query("ROLLBACK");
    }

    console.error(
      "Flight generation failed:",
      error.message
    );

    process.exitCode = 1;

  } finally {
    if (client) {
      client.release();
    }

    await pool.end();
  }
}

seedFlights();
import pool from "./connection.js";
import {
    calculateDistance,
    selectStopover,
    calculateFlightDuration,
    randomInteger,
    randomItem,
    selectAircraft
} from "./flightGeneratorUtils.js";

const TOTAL_FLIGHTS = 350;

function groupAirportsByCountry(airports) {
    const countries = {};

    for (const airport of airports) {
        if (!countries[airport.country]) {
            countries[airport.country] = [];
        }

        countries[airport.country].push(airport);
    }

    return countries;
}

function generateRoutes(countries) {
    const countryNames = Object.keys(countries);
    const routes = [];

    for (const fromCountry of countryNames) {
        for (const toCountry of countryNames) {
            if (fromCountry === toCountry) {
                continue;
            }

            routes.push({
                from: randomItem(countries[fromCountry]),
                to: randomItem(countries[toCountry])
            });
        }
    }

    while (routes.length < TOTAL_FLIGHTS) {
        const fromCountry = randomItem(countryNames);

        const availableCountries = countryNames.filter(
            country => country !== fromCountry
        );

        const toCountry = randomItem(availableCountries);

        routes.push({
            from: randomItem(countries[fromCountry]),
            to: randomItem(countries[toCountry])
        });
    }

    return routes;
}

function generateDepartureTime() {
    const date = new Date();

    date.setUTCDate(
        date.getUTCDate() + randomInteger(1, 30)
    );

    date.setUTCHours(
        randomInteger(0, 23),
        randomItem([0, 15, 30, 45]),
        0,
        0
    );

    return date;
}

async function insertFlight(
    client,
    route,
    airports,
    airlines,
    index
) {
    const { from, to } = route;

    const distance = calculateDistance(from, to);

    const airline = randomItem(airlines);

    const stopover = distance > 3000 && Math.random() < 0.5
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

    const departureTime = generateDepartureTime();

    const arrivalTime = new Date(
        departureTime.getTime() + duration * 60000
    );

    const flightNumber =
        `${airline.code} ${1000 + index}`;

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
        `cloud-flight-${index}`;

    await client.query(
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
            $1, $2, $3, $4, $5,
            $6, $7, $8, $9, $10,
            $11, $12, $13, $14, $15
        )
        ON CONFLICT (generation_key) DO NOTHING
        `,
        [
            airline.id,
            flightNumber,
            from.id,
            to.id,
            departureTime,
            arrivalTime,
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
            throw new Error("Expected 36 airports");
        }

        if (airlines.length === 0) {
            throw new Error("No airlines found");
        }

        const countries = groupAirportsByCountry(airports);

        if (Object.keys(countries).length !== 18) {
            throw new Error("Expected 18 countries");
        }

        const routes = generateRoutes(countries);

        for (let i = 0; i < routes.length; i++) {
            await insertFlight(
                client,
                routes[i],
                airports,
                airlines,
                i + 1
            );
        }

        const result = await client.query(`
            SELECT COUNT(*) AS total
            FROM flights
            WHERE generation_key LIKE 'cloud-flight-%'
        `);

        await client.query("COMMIT");

        console.log("Flight generation completed");
        console.log("Countries: 18");
        console.log("Airports: 36");
        console.log("Generated flights:", result.rows[0].total);

    } catch (error) {
        if (client) {
            await client.query("ROLLBACK");
        }

        console.error("Flight generation failed:", error.message);

        process.exitCode = 1;

    } finally {
        if (client) {
            client.release();
        }

        await pool.end();
    }
}

seedFlights();
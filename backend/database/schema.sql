BEGIN;

CREATE TABLE IF NOT EXISTS airports (
    id SERIAL PRIMARY KEY,
    code VARCHAR(3) NOT NULL UNIQUE,
    city VARCHAR(100) NOT NULL,
    country VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS airlines (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(3) NOT NULL UNIQUE,
    logo VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS flights (
    id SERIAL PRIMARY KEY,

    airline_id INTEGER NOT NULL
        REFERENCES airlines(id),

    flight_number VARCHAR(20) NOT NULL,

    departure_airport_id INTEGER NOT NULL
        REFERENCES airports(id),

    arrival_airport_id INTEGER NOT NULL
        REFERENCES airports(id),

    departure_time TIMESTAMPTZ NOT NULL,
    arrival_time TIMESTAMPTZ NOT NULL,

    duration INTEGER NOT NULL
        CHECK (duration > 0),

    stops INTEGER NOT NULL DEFAULT 0
        CHECK (stops >= 0),

    aircraft VARCHAR(100) NOT NULL,

    wifi BOOLEAN NOT NULL DEFAULT FALSE,
    entertainment BOOLEAN NOT NULL DEFAULT FALSE,
    usb_charging BOOLEAN NOT NULL DEFAULT FALSE,

    CHECK (departure_airport_id <> arrival_airport_id),

    CHECK (arrival_time > departure_time),

    CHECK (
        EXTRACT(EPOCH FROM
            (arrival_time - departure_time)
        ) = duration * 60
    ),

    UNIQUE (airline_id, flight_number, departure_time)
);

CREATE TABLE IF NOT EXISTS ticket_classes (
    id SERIAL PRIMARY KEY,

    flight_id INTEGER NOT NULL
        REFERENCES flights(id) ON DELETE CASCADE,

    class_name VARCHAR(20) NOT NULL
        CHECK (class_name IN ('economy', 'comfort', 'vip')),

    price NUMERIC(10, 2) NOT NULL
        CHECK (price > 0),

    seats INTEGER NOT NULL
        CHECK (seats >= 0),

    cabin_baggage INTEGER NOT NULL
        CHECK (cabin_baggage >= 0),

    checked_baggage INTEGER NOT NULL
        CHECK (checked_baggage >= 0),

    meal VARCHAR(100),

    wifi_included BOOLEAN NOT NULL DEFAULT FALSE,
    refundable BOOLEAN NOT NULL DEFAULT FALSE,
    priority_boarding BOOLEAN NOT NULL DEFAULT FALSE,

    UNIQUE (flight_id, class_name)
);

CREATE INDEX IF NOT EXISTS idx_flights_search
ON flights (
    departure_airport_id,
    arrival_airport_id,
    departure_time
);

COMMIT;

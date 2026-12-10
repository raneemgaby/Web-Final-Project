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

-- ==========================================
-- BOOKINGS TABLE
-- ==========================================

-- Allows us to verify that a ticket class belongs
-- to the selected flight.
CREATE UNIQUE INDEX IF NOT EXISTS idx_ticket_classes_id_flight
ON ticket_classes (id, flight_id);

CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,

    booking_reference VARCHAR(20) NOT NULL UNIQUE,

    flight_id INTEGER NOT NULL,
    ticket_class_id INTEGER NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
        CHECK (status IN ('confirmed', 'cancelled', 'completed')),

    total_price NUMERIC(10, 2) NOT NULL
        CHECK (total_price > 0),

    currency VARCHAR(3) NOT NULL DEFAULT 'USD',

    cancellation_protection BOOLEAN NOT NULL DEFAULT FALSE,

    refund_amount NUMERIC(10, 2) NOT NULL DEFAULT 0
        CHECK (refund_amount >= 0),

    cancelled_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (flight_id)
        REFERENCES flights(id) ON DELETE RESTRICT,

    FOREIGN KEY (ticket_class_id, flight_id)
        REFERENCES ticket_classes(id, flight_id)
        ON DELETE RESTRICT,

    CHECK (
        (status = 'cancelled' AND cancelled_at IS NOT NULL)
        OR
        (status <> 'cancelled' AND cancelled_at IS NULL)
    )
);


-- ==========================================
-- PASSENGERS TABLE
-- ==========================================

CREATE TABLE IF NOT EXISTS passengers (
    id SERIAL PRIMARY KEY,

    booking_id INTEGER NOT NULL
        REFERENCES bookings(id) ON DELETE CASCADE,

    title VARCHAR(10) NOT NULL
        CHECK (title IN ('Mr', 'Mrs', 'Ms', 'Miss', 'Dr')),

    gender VARCHAR(20) NOT NULL,

    first_name VARCHAR(100) NOT NULL,

    last_name VARCHAR(100) NOT NULL,

    date_of_birth DATE NOT NULL,

    nationality VARCHAR(100) NOT NULL,

    passport_number VARCHAR(50) NOT NULL,

    phone VARCHAR(20) NOT NULL,

    email VARCHAR(255) NOT NULL,

    seat_number VARCHAR(10),

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ==========================================
-- INDEXES
-- ==========================================

CREATE INDEX IF NOT EXISTS idx_bookings_flight
ON bookings(flight_id);

CREATE INDEX IF NOT EXISTS idx_bookings_status
ON bookings(status);

CREATE INDEX IF NOT EXISTS idx_passengers_booking
ON passengers(booking_id);

CREATE INDEX IF NOT EXISTS idx_passengers_passport
ON passengers(passport_number);

COMMIT;

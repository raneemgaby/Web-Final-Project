BEGIN;

ALTER TABLE airports
ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION
CHECK (latitude BETWEEN -90 AND 90);

ALTER TABLE airports
ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION
CHECK (longitude BETWEEN -180 AND 180);

ALTER TABLE airports
ADD COLUMN IF NOT EXISTS timezone VARCHAR(100);

ALTER TABLE flights
ADD COLUMN IF NOT EXISTS stopover_airport_id INTEGER
REFERENCES airports(id);

ALTER TABLE flights
ADD COLUMN IF NOT EXISTS layover_minutes INTEGER
NOT NULL DEFAULT 0;

ALTER TABLE flights
ADD COLUMN IF NOT EXISTS generation_key VARCHAR(50) UNIQUE;

ALTER TABLE flights
DROP CONSTRAINT IF EXISTS valid_stopover;

ALTER TABLE flights
ADD CONSTRAINT valid_stopover CHECK (
    (
        stops = 0
        AND stopover_airport_id IS NULL
        AND layover_minutes = 0
    )
    OR
    (
        stops = 1
        AND stopover_airport_id IS NOT NULL
        AND stopover_airport_id <> departure_airport_id
        AND stopover_airport_id <> arrival_airport_id
        AND layover_minutes >= 60
        AND layover_minutes < duration
    )
);

COMMIT;

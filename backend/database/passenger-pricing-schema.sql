BEGIN;

-- Store the individual seat and meal prices for each passenger
ALTER TABLE passengers
  ADD COLUMN IF NOT EXISTS seat_price NUMERIC(10, 2)
    NOT NULL DEFAULT 0 CHECK (seat_price >= 0),
  ADD COLUMN IF NOT EXISTS meal_price NUMERIC(10, 2)
    NOT NULL DEFAULT 0 CHECK (meal_price >= 0);

COMMIT;
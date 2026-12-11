BEGIN;

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS account_id UUID
REFERENCES accounts(id) ON DELETE SET NULL;

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS extra_baggage_weight INTEGER
NOT NULL DEFAULT 0
CHECK (extra_baggage_weight >= 0);

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS extra_baggage_price NUMERIC(10, 2)
NOT NULL DEFAULT 0
CHECK (extra_baggage_price >= 0);

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS payment_id UUID UNIQUE;

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ;

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(10, 2)
NOT NULL DEFAULT 0
CHECK (discount_amount >= 0);

ALTER TABLE bookings
DROP CONSTRAINT IF EXISTS bookings_status_check;

ALTER TABLE bookings
ADD CONSTRAINT bookings_status_check
CHECK (
  status IN (
    'pending',
    'confirmed',
    'cancelled',
    'completed'
  )
);

ALTER TABLE passengers
ADD COLUMN IF NOT EXISTS passport_expiry_date DATE;

ALTER TABLE passengers
ADD COLUMN IF NOT EXISTS meal_preference VARCHAR(100);

ALTER TABLE passengers
ADD COLUMN IF NOT EXISTS extra_baggage_weight INTEGER
NOT NULL DEFAULT 0
CHECK (extra_baggage_weight >= 0);

CREATE INDEX IF NOT EXISTS idx_bookings_account
ON bookings(account_id);

COMMIT;

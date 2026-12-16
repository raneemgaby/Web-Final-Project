
BEGIN;

-- Stop if existing bookings exceed physical seat capacity.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM bookings b
    JOIN passengers p ON p.booking_id = b.id
    JOIN ticket_classes tc ON tc.id = b.ticket_class_id
    WHERE b.status IN ('pending', 'confirmed', 'completed')
    GROUP BY tc.id, tc.class_name
    HAVING COUNT(*) > CASE LOWER(tc.class_name)
      WHEN 'vip' THEN 18
      WHEN 'comfort' THEN 24
      WHEN 'economy' THEN 30
      ELSE 0
    END
  ) THEN
    RAISE EXCEPTION
      'Existing bookings exceed physical seat capacity. Update cancelled.';
  END IF;
END $$;

-- Define physical capacities.
WITH capacities(class_name, capacity) AS (
  VALUES
    ('vip', 18),
    ('comfort', 24),
    ('economy', 30)
),

-- Count passengers with active bookings.
booked AS (
  SELECT
    b.ticket_class_id,
    COUNT(*)::integer AS passenger_count
  FROM bookings b
  JOIN passengers p ON p.booking_id = b.id
  WHERE b.status IN ('pending', 'confirmed', 'completed')
  GROUP BY b.ticket_class_id
),

-- Calculate remaining seats.
availability AS (
  SELECT
    tc.id,
    GREATEST(
      c.capacity - COALESCE(b.passenger_count, 0),
      0
    ) AS remaining_seats
  FROM ticket_classes tc
  JOIN capacities c
    ON LOWER(tc.class_name) = c.class_name
  LEFT JOIN booked b
    ON b.ticket_class_id = tc.id
)

-- Update existing ticket availability.
UPDATE ticket_classes tc
SET seats = availability.remaining_seats
FROM availability
WHERE tc.id = availability.id;

COMMIT;

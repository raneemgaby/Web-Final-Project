
BEGIN;

-- ==========================================
-- 1. AIRPORTS
-- ==========================================

INSERT INTO airports (
  code,
  city,
  country,
  latitude,
  longitude,
  timezone
)
VALUES
  (
    'IST', 'Istanbul', 'Türkiye',
    41.2753, 28.7519, 'Europe/Istanbul'
  ),
  (
    'LHR', 'London', 'United Kingdom',
    51.4700, -0.4543, 'Europe/London'
  ),
  (
    'CDG', 'Paris', 'France',
    49.0097, 2.5479, 'Europe/Paris'
  )
ON CONFLICT (code) DO NOTHING;


-- ==========================================
-- 2. AIRLINES
-- ==========================================

INSERT INTO airlines (name, code)
VALUES
  ('Turkish Airlines', 'TK'),
  ('British Airways', 'BA')
ON CONFLICT (code) DO NOTHING;


-- ==========================================
-- 3. FLIGHTS
-- ==========================================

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
SELECT
  a.id,
  f.flight_number,
  dep.id,
  arr.id,
  f.departure_time,
  f.arrival_time,
  f.duration,
  0,
  f.aircraft,
  TRUE,
  TRUE,
  TRUE,
  NULL,
  0,
  f.generation_key
FROM (
  VALUES
  (
    'TK',
    'TK 1981',
    'IST',
    'LHR',
    '2027-01-15 06:15:00+03'::timestamptz,
    '2027-01-15 08:10:00+00'::timestamptz,
    295,
    'Airbus A321',
    'my-trips-demo-001'
  ),
  (
    'BA',
    'BA 675',
    'IST',
    'LHR',
    '2027-01-20 10:40:00+03'::timestamptz,
    '2027-01-20 12:35:00+00'::timestamptz,
    295,
    'Boeing 787',
    'my-trips-demo-002'
  ),
  (
    'TK',
    'TK 1823',
    'IST',
    'CDG',
    '2026-11-05 09:40:00+03'::timestamptz,
    '2026-11-05 11:15:00+01'::timestamptz,
    215,
    'Airbus A320',
    'my-trips-demo-003'
  )
) AS f (
  airline_code,
  flight_number,
  departure_code,
  arrival_code,
  departure_time,
  arrival_time,
  duration,
  aircraft,
  generation_key
)
JOIN airlines a
  ON a.code = f.airline_code
JOIN airports dep
  ON dep.code = f.departure_code
JOIN airports arr
  ON arr.code = f.arrival_code
ON CONFLICT DO NOTHING;


-- ==========================================
-- 4. TICKET CLASSES
-- ==========================================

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
SELECT
  f.id,
  tc.class_name,
  tc.price,
  tc.seats,
  tc.cabin_baggage,
  tc.checked_baggage,
  tc.meal,
  tc.wifi_included,
  tc.refundable,
  tc.priority_boarding
FROM (
  VALUES
  (
    'my-trips-demo-001', 'economy',
    450.00, 80, 8, 23,
    'Standard meal', FALSE, FALSE, FALSE
  ),
  (
    'my-trips-demo-001', 'comfort',
    850.00, 30, 10, 30,
    'Premium meal', TRUE, TRUE, FALSE
  ),
  (
    'my-trips-demo-001', 'vip',
    1465.00, 10, 12, 40,
    'Chicken and rice', TRUE, TRUE, TRUE
  ),
  (
    'my-trips-demo-002', 'economy',
    355.00, 90, 8, 23,
    'Standard meal', FALSE, FALSE, FALSE
  ),
  (
    'my-trips-demo-002', 'comfort',
    700.00, 25, 10, 30,
    'Premium meal', TRUE, TRUE, FALSE
  ),
  (
    'my-trips-demo-002', 'vip',
    1200.00, 8, 12, 40,
    'Special meal', TRUE, TRUE, TRUE
  ),
  (
    'my-trips-demo-003', 'economy',
    420.00, 75, 8, 23,
    'Standard meal', FALSE, FALSE, FALSE
  ),
  (
    'my-trips-demo-003', 'comfort',
    760.00, 25, 10, 30,
    'Premium meal', TRUE, TRUE, FALSE
  ),
  (
    'my-trips-demo-003', 'vip',
    1350.00, 8, 12, 40,
    'Special meal', TRUE, TRUE, TRUE
  )
) AS tc (
  generation_key,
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
JOIN flights f
  ON f.generation_key = tc.generation_key
ON CONFLICT (flight_id, class_name)
DO NOTHING;


-- ==========================================
-- 5. BOOKINGS
-- ==========================================

INSERT INTO bookings (
  booking_reference,
  flight_id,
  ticket_class_id,
  status,
  total_price,
  currency,
  cancellation_protection
)
SELECT
  b.booking_reference,
  f.id,
  tc.id,
  b.status,
  b.total_price,
  'USD',
  b.cancellation_protection
FROM (
  VALUES
  (
    'TK709X2',
    'my-trips-demo-001',
    'vip',
    'confirmed',
    2930.00,
    TRUE
  ),
  (
    'BA482K7',
    'my-trips-demo-002',
    'economy',
    'confirmed',
    355.00,
    FALSE
  ),
  (
    'TK4M8L1',
    'my-trips-demo-003',
    'economy',
    'completed',
    420.00,
    FALSE
  )
) AS b (
  booking_reference,
  generation_key,
  class_name,
  status,
  total_price,
  cancellation_protection
)
JOIN flights f
  ON f.generation_key = b.generation_key
JOIN ticket_classes tc
  ON tc.flight_id = f.id
  AND tc.class_name = b.class_name
ON CONFLICT (booking_reference)
DO NOTHING;


-- ==========================================
-- 6. PASSENGERS
-- ==========================================

INSERT INTO passengers (
  booking_id,
  title,
  gender,
  first_name,
  last_name,
  date_of_birth,
  nationality,
  passport_number,
  phone,
  email,
  seat_number
)
SELECT
  b.id,
  p.title,
  p.gender,
  p.first_name,
  p.last_name,
  p.date_of_birth,
  p.nationality,
  p.passport_number,
  p.phone,
  p.email,
  p.seat_number
FROM (
  VALUES
  (
    'TK709X2',
    'Mr',
    'Male',
    'Alex',
    'Morgan',
    DATE '1995-04-12',
    'British',
    'TEST10001',
    '+447700900001',
    'alex.test@example.com',
    '4C'
  ),
  (
    'TK709X2',
    'Ms',
    'Female',
    'Emma',
    'Morgan',
    DATE '1998-08-20',
    'British',
    'TEST10002',
    '+447700900002',
    'emma.test@example.com',
    '4D'
  ),
  (
    'BA482K7',
    'Mr',
    'Male',
    'James',
    'Wilson',
    DATE '1990-02-15',
    'British',
    'TEST20001',
    '+447700900003',
    'james.test@example.com',
    '18A'
  ),
  (
    'TK4M8L1',
    'Mrs',
    'Female',
    'Sarah',
    'Brown',
    DATE '1988-11-09',
    'French',
    'TEST30001',
    '+447700900004',
    'sarah.test@example.com',
    '18F'
  )
) AS p (
  booking_reference,
  title,
  gender,
  first_name,
  last_name,
  date_of_birth,
  nationality,
  passport_number,
  phone,
  email,
  seat_number
)
JOIN bookings b
  ON b.booking_reference = p.booking_reference
WHERE NOT EXISTS (
  SELECT 1
  FROM passengers existing
  WHERE existing.booking_id = b.id
    AND existing.passport_number = p.passport_number
);

COMMIT;

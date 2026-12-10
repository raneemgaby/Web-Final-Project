BEGIN;

UPDATE airports AS a
SET
    latitude = data.latitude,
    longitude = data.longitude,
    timezone = data.timezone
FROM (
    VALUES
        ('JFK', 40.6413, -73.7781, 'America/New_York'),
        ('LAX', 33.9416, -118.4085, 'America/Los_Angeles'),

        ('LHR', 51.4700, -0.4543, 'Europe/London'),
        ('MAN', 53.3537, -2.2750, 'Europe/London'),

        ('YYZ', 43.6777, -79.6248, 'America/Toronto'),
        ('YVR', 49.1967, -123.1815, 'America/Vancouver'),

        ('PEK', 40.0799, 116.6031, 'Asia/Shanghai'),
        ('PVG', 31.1443, 121.8083, 'Asia/Shanghai'),

        ('CAI', 30.1219, 31.4056, 'Africa/Cairo'),
        ('HBE', 30.9177, 29.6964, 'Africa/Cairo'),

        ('CDG', 49.0097, 2.5479, 'Europe/Paris'),
        ('NCE', 43.6584, 7.2159, 'Europe/Paris'),

        ('BER', 52.3667, 13.5033, 'Europe/Berlin'),
        ('FRA', 50.0379, 8.5622, 'Europe/Berlin'),

        ('DEL', 28.5562, 77.1000, 'Asia/Kolkata'),
        ('BOM', 19.0896, 72.8656, 'Asia/Kolkata'),

        ('FCO', 41.8003, 12.2389, 'Europe/Rome'),
        ('MXP', 45.6301, 8.7281, 'Europe/Rome'),

        ('HND', 35.5494, 139.7798, 'Asia/Tokyo'),
        ('KIX', 34.4347, 135.2440, 'Asia/Tokyo'),

        ('AMM', 31.7226, 35.9932, 'Asia/Amman'),
        ('AQJ', 29.6116, 35.0181, 'Asia/Amman'),

        ('BEY', 33.8209, 35.4884, 'Asia/Beirut'),

        ('SVO', 55.9726, 37.4146, 'Europe/Moscow'),
        ('LED', 59.8003, 30.2625, 'Europe/Moscow'),

        ('RUH', 24.9576, 46.6988, 'Asia/Riyadh'),
        ('JED', 21.6796, 39.1565, 'Asia/Riyadh'),

        ('MAD', 40.4983, -3.5676, 'Europe/Madrid'),
        ('BCN', 41.2974, 2.0833, 'Europe/Madrid'),

        ('DAM', 33.4115, 36.5156, 'Asia/Damascus'),
        ('ALP', 36.1807, 37.2244, 'Asia/Damascus'),

        ('IST', 41.2753, 28.7519, 'Europe/Istanbul'),
        ('ESB', 40.1281, 32.9951, 'Europe/Istanbul'),
        ('AYT', 36.8987, 30.8005, 'Europe/Istanbul'),

        ('KBP', 50.3450, 30.8947, 'Europe/Kyiv'),
        ('LWO', 49.8125, 23.9561, 'Europe/Kyiv')

) AS data (code, latitude, longitude, timezone)

WHERE a.code = data.code;

ALTER TABLE airports
ALTER COLUMN latitude SET NOT NULL;

ALTER TABLE airports
ALTER COLUMN longitude SET NOT NULL;

ALTER TABLE airports
ALTER COLUMN timezone SET NOT NULL;

COMMIT;

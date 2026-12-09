INSERT INTO airports (code, city, country)
VALUES
    ('JFK', 'New York', 'USA'),
    ('LAX', 'Los Angeles', 'USA'),

    ('LHR', 'London', 'United Kingdom'),
    ('MAN', 'Manchester', 'United Kingdom'),

    ('YYZ', 'Toronto', 'Canada'),
    ('YVR', 'Vancouver', 'Canada'),

    ('PEK', 'Beijing', 'China'),
    ('PVG', 'Shanghai', 'China'),

    ('CAI', 'Cairo', 'Egypt'),
    ('HBE', 'Alexandria', 'Egypt'),

    ('CDG', 'Paris', 'France'),
    ('NCE', 'Nice', 'France'),

    ('BER', 'Berlin', 'Germany'),
    ('FRA', 'Frankfurt', 'Germany'),

    ('DEL', 'New Delhi', 'India'),
    ('BOM', 'Mumbai', 'India'),

    ('FCO', 'Rome', 'Italy'),
    ('MXP', 'Milan', 'Italy'),

    ('HND', 'Tokyo', 'Japan'),
    ('KIX', 'Osaka', 'Japan'),

    ('AMM', 'Amman', 'Jordan'),
    ('AQJ', 'Aqaba', 'Jordan'),

    ('BEY', 'Beirut', 'Lebanon'),

    ('SVO', 'Moscow', 'Russia'),
    ('LED', 'Saint Petersburg', 'Russia'),

    ('RUH', 'Riyadh', 'Saudi Arabia'),
    ('JED', 'Jeddah', 'Saudi Arabia'),

    ('MAD', 'Madrid', 'Spain'),
    ('BCN', 'Barcelona', 'Spain'),

    ('DAM', 'Damascus', 'Syria'),
    ('ALP', 'Aleppo', 'Syria'),

    ('IST', 'Istanbul', 'Turkey'),
    ('ESB', 'Ankara', 'Turkey'),
    ('AYT', 'Antalya', 'Turkey'),

    ('KBP', 'Kyiv', 'Ukraine'),
    ('LWO', 'Lviv', 'Ukraine')

ON CONFLICT (code) DO NOTHING;


INSERT INTO airlines (name, code, logo)
VALUES
    ('American Airlines', 'AA', '🇺🇸'),
    ('Delta Air Lines', 'DL', '🇺🇸'),
    ('United Airlines', 'UA', '🇺🇸'),

    ('British Airways', 'BA', '🇬🇧'),

    ('Air Canada', 'AC', '🇨🇦'),

    ('Air China', 'CA', '🇨🇳'),
    ('China Eastern Airlines', 'MU', '🇨🇳'),

    ('EgyptAir', 'MS', '🇪🇬'),

    ('Air France', 'AF', '🇫🇷'),

    ('Lufthansa', 'LH', '🇩🇪'),

    ('Air India', 'AI', '🇮🇳'),

    ('ITA Airways', 'AZ', '🇮🇹'),

    ('Japan Airlines', 'JL', '🇯🇵'),
    ('All Nippon Airways', 'NH', '🇯🇵'),

    ('Royal Jordanian', 'RJ', '🇯🇴'),

    ('Middle East Airlines', 'ME', '🇱🇧'),

    ('Aeroflot', 'SU', '🇷🇺'),

    ('Saudia', 'SV', '🇸🇦'),

    ('Iberia', 'IB', '🇪🇸'),

    ('Syrian Air', 'RB', '🇸🇾'),

    ('Turkish Airlines', 'TK', '🇹🇷'),
    ('Pegasus Airlines', 'PC', '🇹🇷'),
    ('AJet', 'VF', '🇹🇷'),

    ('Ukraine International Airlines', 'PS', '🇺🇦')

ON CONFLICT (code) DO NOTHING;

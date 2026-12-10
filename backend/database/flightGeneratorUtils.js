const EARTH_RADIUS = 6371;
const AVERAGE_SPEED = 800;
function toRadians(degrees) {
    return degrees * Math.PI / 180;
}

export function calculateDistance(from, to) {
    const latitudeDifference = toRadians(
        to.latitude - from.latitude
    );

    const longitudeDifference = toRadians(
        to.longitude - from.longitude
    );

    const latitude1 = toRadians(from.latitude);
    const latitude2 = toRadians(to.latitude);

    const a =
        Math.sin(latitudeDifference / 2) ** 2 +
        Math.cos(latitude1) *
        Math.cos(latitude2) *
        Math.sin(longitudeDifference / 2) ** 2;

    const c = 2 * Math.asin(
        Math.sqrt(Math.min(1, Math.max(0, a)))
    );

    return EARTH_RADIUS * c;
}

export function selectStopover(from, to, airports) {
    const directDistance = calculateDistance(from, to);

    const candidates = airports
        .filter(airport =>
            airport.country !== from.country &&
            airport.country !== to.country
        )
        .map(airport => {
            const firstDistance = calculateDistance(
                from, airport
            );

            const secondDistance = calculateDistance(
                airport, to
            );

            const totalDistance =
                firstDistance + secondDistance;

            return {
                airport,
                firstDistance,
                secondDistance,
                totalDistance
            };
        })
        .filter(candidate =>
            candidate.totalDistance <= directDistance * 1.15 &&
            candidate.firstDistance >= directDistance * 0.15 &&
            candidate.secondDistance >= directDistance * 0.15
        )
        .sort((a, b) =>
            a.totalDistance - b.totalDistance
        );

    return candidates[0]?.airport ?? null;
}

export function calculateFlightDuration(
    from,
    to,
    stopover = null,
    layoverMinutes = 0
) {
    if (!stopover) {
        const distance = calculateDistance(from, to);

        return Math.ceil(
            distance / AVERAGE_SPEED * 60 + 30
        );
    }

    const firstDistance = calculateDistance(
        from, stopover
    );

    const secondDistance = calculateDistance(
        stopover, to
    );

    const firstDuration = Math.ceil(
        firstDistance / AVERAGE_SPEED * 60 + 30
    );

    const secondDuration = Math.ceil(
        secondDistance / AVERAGE_SPEED * 60 + 30
    );

    return firstDuration +
        layoverMinutes +
        secondDuration;
}

export function randomInteger(min, max) {
    return Math.floor(
        Math.random() * (max - min + 1)
    ) + min;
}

export function randomItem(items) {
    return items[randomInteger(0, items.length - 1)];
}

export function selectAircraft(distance) {
    if (distance > 6000) {
        return randomItem([
            "Boeing 777",
            "Boeing 787",
            "Airbus A350"
        ]);
    }

    if (distance > 3000) {
        return randomItem([
            "Airbus A321neo",
            "Airbus A330",
            "Boeing 787"
        ]);
    }

    return randomItem([
        "Airbus A320",
        "Airbus A321",
        "Boeing 737"
    ]);
}
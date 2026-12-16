// Reusable functions for processing flight information.
export const ticketClasses = [
  { key: "economy", label: "Economy" },
  { key: "comfort", label: "Comfort" },
  { key: "vip", label: "VIP" }
];

export const exchangeRates = {
  USD: 1,
  TL: 40,
  EURO: 0.92
};

export function getPassengerCount(searchData) {
  return Number(searchData.adults) +
         Number(searchData.children);
}

export function getVisibleClasses(flight, selectedFilter) {
  return ticketClasses.filter((ticket) => {
    return (
      flight.classes[ticket.key] &&
      (
        selectedFilter === "All" ||
        ticket.label === selectedFilter
      )
    );
  });
}

export function getAvailableClasses(
  flight,
  selectedFilter,
  passengerCount
) {
  return getVisibleClasses(flight, selectedFilter)
    .filter((ticket) => {
      return flight.classes[ticket.key].seats >= passengerCount;
    });
}
// Keep the selected class or choose the first available class.
export function getActiveClass(
  availableClasses,
  selectedClass
) {
  return availableClasses.some(
    (ticket) => ticket.key === selectedClass
  )
    ? selectedClass
    : availableClasses[0]?.key;
}

export function filterFlights(
  flights,
  searchData,
  selectedFilter,
  selectedStops
) {
  // Normalize airport inputs and calculate passenger count.
  const from = searchData.from.trim().toLowerCase();
  const to = searchData.to.trim().toLowerCase();

  const passengerCount = getPassengerCount(searchData);

  return flights.filter((flight) => {

    const matchesFrom =
      !from ||
      flight.departure.city.toLowerCase() === from ||
      flight.departure.airport.toLowerCase() === from;

    const matchesTo =
      !to ||
      flight.arrival.city.toLowerCase() === to ||
      flight.arrival.airport.toLowerCase() === to;

    const matchesStops =
      selectedStops === "All" ||
      (
        selectedStops === "Non-stop" &&
        flight.stops === 0
      ) ||
      (
        selectedStops === "With stops" &&
        flight.stops > 0
      );
    // Require at least one available ticket class.
    const matchesClass = getAvailableClasses(
      flight,
      selectedFilter,
      passengerCount
    ).length > 0;

    return (
      matchesFrom &&
      matchesTo &&
      matchesStops &&
      matchesClass
    );
  });
}
// cheapest ticket
export function getAvailableFarePrice(
  flight,
  selectedFilter,
  passengerCount
) {

  const availableClasses = getAvailableClasses(
    flight,
    selectedFilter,
    passengerCount
  );

  return Math.min(
    ...availableClasses.map(
      (ticket) => flight.classes[ticket.key].price
    )
  );
}

export function sortFlights(
  flights,
  selectedSort,
  selectedFilter,
  passengerCount
) {

  return [...flights].sort((a, b) => {

    if (selectedSort === "Cheapest") {

      const priceA = getAvailableFarePrice(
        a,
        selectedFilter,
        passengerCount
      );

      const priceB = getAvailableFarePrice(
        b,
        selectedFilter,
        passengerCount
      );

      if (priceA === priceB) {
        return 0;
      }

      return priceA - priceB;
    }

    if (selectedSort === "Fastest") {
      return a.duration - b.duration;
    }

    if (selectedSort === "Earliest") {
      return a.departure.time.localeCompare(
        b.departure.time
      );
    }

    return 0;
  });
}

export function formatPrice(price, currency, exchangeRate) {

  const currencyCodes = {
    USD: "USD",
    TL: "TRY",
    EURO: "EUR"
  };

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCodes[currency],
    maximumFractionDigits: 2
  }).format(price * exchangeRate);
}

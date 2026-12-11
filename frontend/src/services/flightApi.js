const API_URL = import.meta.env.VITE_API_URL;

export async function getFlights(searchData = {}) {
  const params = new URLSearchParams();

  if (searchData.from) {
    params.set("from", searchData.from);
  }

  if (searchData.to) {
    params.set("to", searchData.to);
  }

  if (searchData.departureDate) {
    params.set("date", searchData.departureDate);
  }

  const passengerCount =
    Number(searchData.adults ?? 1) +
    Number(searchData.children ?? 0);

  params.set("passengerCount", passengerCount);

  if (
    searchData.ticketClass &&
    searchData.ticketClass.toLowerCase() !== "all"
  ) {
    params.set(
      "ticketClass",
      searchData.ticketClass.toLowerCase()
    );
  }

  const response = await fetch(
    `${API_URL}/flights?${params.toString()}`
  );

  if (!response.ok) {
    const error = await response.json();

    throw new Error(
      error.error || "Failed to retrieve flights"
    );
  }

  const data = await response.json();

  return data.flights;
}

export async function getFlightById(id) {
  const response = await fetch(
    `${API_URL}/flights/${id}`
  );

  if (!response.ok) {
    throw new Error("Failed to retrieve flight details");
  }

  return await response.json();
}
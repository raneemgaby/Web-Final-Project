const API_URL = import.meta.env.VITE_API_URL;
export async function getFlights(searchData = {}) {
  // Prepare query parameters for the flight API request.
  const params = new URLSearchParams();
  // to request parameters
  if (searchData.from) {
    params.set("from", searchData.from);
  }

  if (searchData.to) {
    params.set("to", searchData.to);
  }

  if (searchData.departureDate) {
    params.set("date", searchData.departureDate);
  }

  params.set("adults", searchData.adults ?? 1);
  params.set("children", searchData.children ?? 0);

  if (searchData.ticketClass) {
    params.set("class", searchData.ticketClass);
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
// Retrieve the latest occupied seats for a specific flight.
export async function getOccupiedSeats(id, signal) {
  const response = await fetch(
    `${API_URL}/flights/${id}/seats`,
    {
      signal,
      cache: "no-store"
    }
  );

  if (!response.ok) {
    throw new Error("Failed to retrieve occupied seats");
  }

  const data = await response.json();

  return data.occupiedSeats;
}
const API_URL = import.meta.env.VITE_API_URL;

export async function getAirports() {
  const response = await fetch(`${API_URL}/airports`);

  if (!response.ok) {
    throw new Error("Failed to retrieve airports");
  }

  const data = await response.json();

  return data.airports;
}
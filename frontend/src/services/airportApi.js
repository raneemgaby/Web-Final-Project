const API_URL = import.meta.env.VITE_API_URL;

export async function getAirports() {
   if (!API_URL) {
    throw new Error("API URL is not configured");
  }
  const response = await fetch(`${API_URL}/airports`);

  if (!response.ok) {
    throw new Error("Failed to retrieve airports");
  }

  const data = await response.json();
  if (!Array.isArray(data.airports)) {
    throw new Error("Invalid airport data received");
  }
  return data.airports;
}
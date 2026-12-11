const API_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  "http://localhost:3000"
).replace(/\/+$/, "").replace(/\/api$/, "");

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: "include"
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new Error(
      "Unable to connect to the booking server. Please check your connection and try again."
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.error ||
      data?.message ||
      "Unable to complete the request."
    );
  }

  if (data === null) {
    throw new Error("Invalid response from the booking server.");
  }

  return data;
}

export async function getBookings(signal) {
  const data = await request("/api/bookings", {
    signal
  });

  if (!Array.isArray(data?.bookings)) {
    throw new Error("Invalid booking response.");
  }

  return data.bookings;
}

export async function getBookingById(id) {
  return request(`/api/bookings/${id}`);
}

export async function cancelBooking(id) {
  const data = await request(`/api/bookings/${id}`, {
    method: "DELETE"
  });

  return data.booking;
}

export async function verifyTicket(reference, signal) {
  return request(
    `/api/bookings/verify/${encodeURIComponent(reference)}`,
    { signal }
  );
}

export async function createBooking(bookingData) {
  const data = await request("/api/bookings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(bookingData)
  });

  return data.booking;
}
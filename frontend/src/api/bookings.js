const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "").replace(/\/api$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.error || "Unable to complete the request."
    );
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
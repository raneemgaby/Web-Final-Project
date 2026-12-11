export function getTicketUrl(bookingReference) {
  const baseUrl = (
    import.meta.env.VITE_PUBLIC_URL ||
    window.location.origin
  ).replace(/\/+$/, "");

  return `${baseUrl}/ticket/${encodeURIComponent(
    bookingReference
  )}`;
}
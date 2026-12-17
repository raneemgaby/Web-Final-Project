import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import { getTicketUrl } from "./ticketUrl";

export async function generateETicket(booking) {
  const doc = new jsPDF();
  const flight = booking.flight;

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: booking.currency
});

const formattedPrice = currencyFormatter.format(booking.totalPrice);

function formatExtraPrice(price) {
  return Number(price) > 0
    ? currencyFormatter.format(Number(price))
    : "No charge recorded";
}
  const qrImage = await QRCode.toDataURL(
    getTicketUrl(booking.bookingReference),
    {
      width: 300,
      margin: 4,
      errorCorrectionLevel: "M"
    }
  );

  let y = 65;

  function ensureSpace(height) {
    if (y + height > 275) {
      doc.addPage();
      y = 20;
    }
  }

  function addSection(title) {
    ensureSpace(22);

    doc.setFillColor(237, 245, 252);
    doc.roundedRect(15, y, 180, 10, 2, 2, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(23, 105, 170);

    doc.text(title, 20, y + 7);

    y += 17;
  }

  function addField(label, value) {
    doc.setFontSize(10);

    const lines = doc.splitTextToSize(
      String(value ?? "Not available"),
      105
    );

    const height = Math.max(8, lines.length * 5 + 3);

    ensureSpace(height);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(113, 128, 150);
    doc.text(label, 20, y);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(23, 43, 77);
    doc.text(lines, 85, y);

    y += height;
  }

  // PDF HEADER

  doc.setFillColor(23, 105, 170);
  doc.rect(0, 0, 210, 35, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.text("Cloud Airlines", 15, 15);

  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("Electronic Flight Ticket", 15, 25);

  // BOOKING REFERENCE AND QR CODE

  doc.setTextColor(113, 128, 150);
  doc.setFontSize(10);
  doc.text("Booking reference", 15, 45);

  doc.setTextColor(23, 43, 77);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(booking.bookingReference, 15, 55);

  doc.addImage(qrImage, "PNG", 160, 38, 32, 32);

  y = 78;

  // FLIGHT INFORMATION

  addSection("Flight Information");

  addField("Airline", flight.airline);
  addField("Flight number", flight.flightNumber);

  addField(
    "Departure",
    `${flight.departure.city} (${flight.departure.airport})`
  );

  addField(
    "Departure date and time",
    `${flight.departure.date} - ${flight.departure.time}`
  );

  addField(
    "Arrival",
    `${flight.arrival.city} (${flight.arrival.airport})`
  );

  addField(
    "Arrival date and time",
    `${flight.arrival.date} - ${flight.arrival.time}`
  );

  addField(
    "Duration",
    `${Math.floor(flight.duration / 60)}h ${flight.duration % 60}m`
  );

  addField(
    "Stops",
    flight.stops === 0 ? "Non-stop" : flight.stops
  );

  addField("Ticket class", booking.ticketClass);
  addField("Booking status", booking.status);

  // PASSENGER INFORMATION

  addSection("Passenger Information");

  booking.passengers.forEach((passenger, index) => {
    ensureSpace(passenger.mealPreference != null ? 55 : 24);

    addField(
      `Passenger ${index + 1}`,
      `${passenger.firstName} ${passenger.lastName}`
    );

    addField("Seat", passenger.seat);

    if (passenger.seatPrice != null) {
      addField(
        "Seat price",
        formatExtraPrice(passenger.seatPrice)
      );
    }

    if (passenger.mealPreference != null) {
      addField("Selected meal", passenger.mealPreference);
    }

    if (passenger.mealPrice != null) {
      addField(
        "Meal price",
        formatExtraPrice(passenger.mealPrice)
      );
    }

    if (passenger.extraBaggageWeight != null) {
      addField(
        "Extra baggage",
        `${passenger.extraBaggageWeight} kg`
      );
    }

    y += 3;
  });

  // BAGGAGE AND SERVICES

  addSection("Baggage and Services");

  addField(
    "Cabin baggage",
    `${booking.baggage.cabin} kg`
  );

  addField(
    "Checked baggage",
    `${booking.baggage.checked} kg`
  );

  addField(
    "Extra baggage",
    `${booking.baggage.extra} kg`
  );

  addField("Meal", booking.meal);

  // PAYMENT INFORMATION

  addSection("Payment Information");

  addField("Total paid", formattedPrice);

  addField(
    "Refund policy",
    "Full refund for eligible account cancellations"
  );

  // FOOTER

  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);

    doc.setDrawColor(225, 234, 243);
    doc.line(15, 280, 195, 280);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(113, 128, 150);

    doc.text(
      "Cloud Airlines | E-ticket - Not a boarding pass",
      15,
      286
    );

    doc.text(
      `${page} / ${pageCount}`,
      195,
      286,
      { align: "right" }
    );
  }

  // DOWNLOAD PDF

  doc.save(
    `CloudAirlines-${booking.bookingReference}.pdf`
  );
}
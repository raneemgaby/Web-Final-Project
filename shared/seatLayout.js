const seatLayout = {
  vip: {
    firstRow: 1,
    lastRow: 3
  },
  comfort: {
    firstRow: 4,
    lastRow: 7
  },
  economy: {
    firstRow: 8,
    lastRow: 12
  }
};

export const seatLetters = [
  "A", "B", "C", "D", "E", "F"
];

export const WINDOW_SEAT_PRICE = 10;

export function getSeatRows(ticketClass) {
  const layout = seatLayout[ticketClass];

  if (!layout) {
    return [];
  }

  return Array.from(
    {
      length: layout.lastRow - layout.firstRow + 1
    },
    (_, index) => layout.firstRow + index
  );
}

export function isSeatValidForClass(seat, ticketClass) {
  if (typeof seat !== "string") {
    return false;
  }

  const rows = getSeatRows(ticketClass);

  return rows.some(row =>
    seatLetters.some(letter =>
      seat === `${row}${letter}`
    )
  );
}

export function getSeatPrice(seat) {
  const isWindowSeat =
    typeof seat === "string" &&
    /^[1-9][0-9]*[AF]$/.test(seat);

  return isWindowSeat ? WINDOW_SEAT_PRICE : 0;
}

export function calculateTotalSeatPrice(selectedSeats) {
  return selectedSeats.reduce(
    (total, seat) => total + getSeatPrice(seat),
    0
  );
}
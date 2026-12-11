const seatLayout = {
  vip: {
    firstRow: 1,
    lastRow: 3
  },
  comfort: {
    firstRow: 4,
    lastRow: 8
  },
  economy: {
    firstRow: 9,
    lastRow: 23
  }
};

export const seatLetters = [
  "A", "B", "C", "D", "E", "F"
];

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
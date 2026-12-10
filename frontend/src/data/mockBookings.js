const mockBookings = [
  {
    id: 1,
    bookingReference: "TK709X2",
    status: "confirmed",

    flight: {
      airline: "Turkish Airlines",
      flightNumber: "TK 1981",

      departure: {
        city: "Istanbul",
        airport: "IST",
        time: "06:15",
        date: "2026-12-25"
      },

      arrival: {
        city: "London",
        airport: "LHR",
        time: "08:10",
        date: "2026-12-25"
      },

      duration: 295,
      stops: 0
    },

    ticketClass: "VIP",

    passengers: [
      {
        id: 1,
        firstName: "Alex",
        lastName: "Morgan",
        seat: "4C"
      },
      {
        id: 2,
        firstName: "Emma",
        lastName: "Morgan",
        seat: "4D"
      }
    ],

    baggage: {
      cabin: 12,
      checked: 40,
      extra: 10
    },

    meal: "Chicken and rice",
    currency: "USD",
    totalPrice: 2930,
    cancellationProtection: true
  },

  {
    id: 2,
    bookingReference: "BA482K7",
    status: "confirmed",

    flight: {
      airline: "British Airways",
      flightNumber: "BA 675",

      departure: {
        city: "Istanbul",
        airport: "IST",
        time: "10:40",
        date: "2027-01-10"
      },

      arrival: {
        city: "London",
        airport: "LHR",
        time: "12:35",
        date: "2027-01-10"
      },

      duration: 235,
      stops: 0
    },

    ticketClass: "Economy",

    passengers: [
      {
        id: 3,
        firstName: "Alex",
        lastName: "Morgan",
        seat: "18A"
      }
    ],

    baggage: {
      cabin: 8,
      checked: 20,
      extra: 0
    },

    meal: "Standard meal",
    currency: "USD",
    totalPrice: 355,
    cancellationProtection: false
  },

  {
    id: 3,
    bookingReference: "TK4M8L1",
    status: "completed",

    flight: {
      airline: "Turkish Airlines",
      flightNumber: "TK 1823",

      departure: {
        city: "Istanbul",
        airport: "IST",
        time: "09:40",
        date: "2026-11-05"
      },

      arrival: {
        city: "Paris",
        airport: "CDG",
        time: "11:15",
        date: "2026-11-05"
      },

      duration: 215,
      stops: 0
    },

    ticketClass: "Economy",

    passengers: [
      {
        id: 4,
        firstName: "Alex",
        lastName: "Morgan",
        seat: "18F"
      }
    ],

    baggage: {
      cabin: 8,
      checked: 23,
      extra: 0
    },

    meal: "Standard meal",
    currency: "USD",
    totalPrice: 280,
    cancellationProtection: false
  }
];

export default mockBookings;
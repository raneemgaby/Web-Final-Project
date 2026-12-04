const flights = [
  {
    id: 1,
    airline: "Turkish Airlines",
    flightNumber: "TK 1981",
    logo: "🇹🇷",

    departure: {
      city: "Istanbul",
      airport: "IST",
      time: "06:15"
    },

    arrival: {
      city: "London",
      airport: "LHR",
      time: "08:10"
    },

    duration: 235,
    stops: 0,
    aircraft: "Airbus A321",

    services: {
      wifi: true,
      entertainment: true,
      usbCharging: true
    },

    classes: {
      economy: {
        price: 320,
        seats: 15,
        cabinBaggage: 8,
        checkedBaggage: 23,
        meal: "Standard meal",
        wifiIncluded: false,
        refundable: false,
        priorityBoarding: false
      },

      comfort: {
        price: 890,
        seats: 8,
        cabinBaggage: 10,
        checkedBaggage: 30,
        meal: "Premium meal",
        wifiIncluded: true,
        refundable: false,
        priorityBoarding: true
      },

      vip: {
        price: 1450,
        seats: 5,
        cabinBaggage: 12,
        checkedBaggage: 40,
        meal: "Premium menu",
        wifiIncluded: true,
        refundable: true,
        priorityBoarding: true
      }
    }
  },

  {
    id: 2,
    airline: "British Airways",
    flightNumber: "BA 675",
    logo: "🇬🇧",

    departure: {
      city: "Istanbul",
      airport: "IST",
      time: "10:40"
    },

    arrival: {
      city: "London",
      airport: "LHR",
      time: "12:35"
    },

    duration: 235,
    stops: 0,
    aircraft: "Airbus A320",

    services: {
      wifi: true,
      entertainment: false,
      usbCharging: true
    },

    classes: {
      economy: {
        price: 355,
        seats: 12,
        cabinBaggage: 8,
        checkedBaggage: 20,
        meal: "Standard meal",
        wifiIncluded: false,
        refundable: false,
        priorityBoarding: false
      },

      comfort: {
        price: 975,
        seats: 6,
        cabinBaggage: 10,
        checkedBaggage: 30,
        meal: "Premium meal",
        wifiIncluded: true,
        refundable: false,
        priorityBoarding: true
      },

      vip: {
        price: 1620,
        seats: 3,
        cabinBaggage: 12,
        checkedBaggage: 40,
        meal: "Premium menu",
        wifiIncluded: true,
        refundable: true,
        priorityBoarding: true
      }
    }
  },

  {
    id: 3,
    airline: "Lufthansa",
    flightNumber: "LH 1359",
    logo: "🇩🇪",

    departure: {
      city: "Istanbul",
      airport: "IST",
      time: "09:05"
    },

    arrival: {
      city: "London",
      airport: "LHR",
      time: "13:50"
    },

    duration: 285,
    stops: 1,
    aircraft: "Airbus A320",

    services: {
      wifi: false,
      entertainment: false,
      usbCharging: true
    },

    classes: {
      economy: {
        price: 285,
        seats: 20,
        cabinBaggage: 8,
        checkedBaggage: 23,
        meal: "Standard meal",
        wifiIncluded: false,
        refundable: false,
        priorityBoarding: false
      },

      comfort: {
        price: 760,
        seats: 10,
        cabinBaggage: 10,
        checkedBaggage: 30,
        meal: "Premium meal",
        wifiIncluded: false,
        refundable: false,
        priorityBoarding: true
      },

      vip: {
        price: 1290,
        seats: 4,
        cabinBaggage: 12,
        checkedBaggage: 40,
        meal: "Premium menu",
        wifiIncluded: false,
        refundable: true,
        priorityBoarding: true
      }
    }
  }
];

export default flights;

export function validateFlightSearch(req, res, next) {
  const {
    from,
    to,
    date,
    adults = "1",
    children = "0",
    class: ticketClass
  } = req.query;

  const errors = [];

  const airportPattern = /^[A-Za-z]{3}$/;

  if (from !== undefined && (
    typeof from !== "string" ||
    !airportPattern.test(from)
  )) {
    errors.push("Invalid departure airport");
  }

  if (to !== undefined && (
    typeof to !== "string" ||
    !airportPattern.test(to)
  )) {
    errors.push("Invalid arrival airport");
  }

  if (
    typeof from === "string" &&
    typeof to === "string" &&
    from.toUpperCase() === to.toUpperCase()
  ) {
    errors.push("Departure and arrival airports must be different");
  }

  if (date !== undefined) {
    if (
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      errors.push("Date must use YYYY-MM-DD format");
    } else {
      const parsedDate = new Date(date); //converting

      if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
      ) {
        errors.push("Invalid departure date");
      }
    }
  }

  const adultCount = Number(adults);
  const childCount = Number(children);

  if (
    typeof adults !== "string" ||
    !/^\d+$/.test(adults) ||
    !Number.isInteger(adultCount) ||
    adultCount < 1
  ) {
    errors.push("At least one adult is required");
  }

  if (
    typeof children !== "string" ||
    !/^\d+$/.test(children) ||
    !Number.isInteger(childCount) ||
    childCount < 0
  ) {
    errors.push("Invalid number of children");
  }

  const passengerCount = adultCount + childCount;

  if (passengerCount > 9) {
    errors.push("Maximum 9 passengers per booking");
  }

  const allowedClasses = ["economy", "comfort", "vip"];

  if (ticketClass !== undefined && (
    typeof ticketClass !== "string" ||
    !allowedClasses.includes(ticketClass.toLowerCase())
  )) {
    errors.push("Invalid ticket class");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: "Invalid search parameters",
      details: errors
    });
  }

  req.flightSearch = {
    from: from?.toUpperCase(),
    to: to?.toUpperCase(),
    date,
    adults: adultCount,
    children: childCount,
    passengerCount,
    ticketClass: ticketClass?.toLowerCase()
  };

  next();
}
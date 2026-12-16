import test from "node:test";
import assert from "node:assert/strict";
import flights from "../data/flights.js";

import {
  getPassengerCount,
  getAvailableClasses,
  getActiveClass,
  filterFlights,
  sortFlights,
  formatPrice
} from "./flightUtils.js";

const searchData = {
  from: "Istanbul",
  to: "London",
  departureDate: "2026-12-20",
  returnDate: "",
  adults: 1,
  children: 0
};
test("Calculates total passenger count", () => {
  const result = getPassengerCount({
    adults: 4,
    children: 2
  });

  assert.equal(result, 6);
});

test("Filters flights by route", () => {

  const result = filterFlights(
    flights,
    searchData,
    "All",
    "All"
  );

  assert.equal(result.length, 3);
});

test("Returns no flights for an unavailable route", () => {

  const result = filterFlights(
    flights,
    {
      ...searchData,
      to: "Tokyo"
    },
    "All",
    "All"
  );
  //It compares the actual result with the expected result.
  assert.equal(result.length, 0);
});

test("Filters non-stop flights", () => {

  const result = filterFlights(
    flights,
    searchData,
    "All",
    "Non-stop"
  );

  assert.equal(result.length, 2);
});

test("Filters flights with stops", () => {

  const result = filterFlights(
    flights,
    searchData,
    "All",
    "With stops"
  );

  assert.equal(result.length, 1);
});

test("Excludes unavailable VIP tickets", () => {

  const result = filterFlights(
    flights,
    {
      ...searchData,
      adults: 6
    },
    "VIP",
    "All"
  );

  assert.equal(result.length, 0);
});

test("Returns no flights when there are not enough seats", () => {

  const result = filterFlights(
    flights,
    {
      ...searchData,
      adults: 21
    },
    "All",
    "All"
  );

  assert.equal(result.length, 0);
});

test("Automatically selects an available class", () => {

  const availableClasses = getAvailableClasses(
    flights[0],
    "All",
    6
  );

  const result = getActiveClass(
    availableClasses,
    "vip"
  );

  assert.equal(result, "economy");
});

test("Sorts flights by cheapest price", () => {

  const result = sortFlights(
    flights,
    "Cheapest",
    "All",
    1
  );

  assert.equal(result[0].id, 3);
});

test("Sorts flights by earliest departure", () => {

  const result = sortFlights(
    flights,
    "Earliest",
    "All",
    1
  );

  assert.equal(result[0].id, 1);
});

test("Sorts flights by shortest duration", () => {

  const result = sortFlights(
    flights,
    "Fastest",
    "All",
    1
  );

  assert.equal(result[0].duration, 235);
});

test("Sorting does not modify original flight data", () => {

  const originalIds = flights.map((flight) => flight.id);

  sortFlights(
    flights,
    "Cheapest",
    "All",
    1
  );

  assert.deepEqual(
    flights.map((flight) => flight.id),
    originalIds
  );
});

test("Formats USD ticket price", () => {

  const result = formatPrice(320, "USD", 1);

  assert.equal(result, "$320.00");
});

test("Converts USD ticket price to EUR", () => {

  const result = formatPrice(320, "EURO", 0.92);

  assert.equal(result, "€294.40");
});

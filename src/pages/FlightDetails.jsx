import { useState } from "react";
import { useLocation } from "react-router-dom";
import "./FlightDetails.css";

function FlightDetails({ flight, ticketClass = "Economy" }) {

  const location = useLocation();

  const adults = location.state?.adults ?? 1;
  const children = location.state?.children ?? 0;

  const totalPassengers = adults + children;

  const [selectedMeal, setSelectedMeal] = useState("");
  const [selectedSeats, setSelectedSeats] = useState([]);

  const mealOptions = [
    "Standard Meal",
    "Vegetarian Meal",
    "Vegan Meal",
    "Halal Meal",
    "No Meal"
  ];

  const seatRows = [1, 2, 3, 4, 5, 6];
  const seatLetters = ["A", "B", "C", "D", "E", "F"];

  const occupiedSeats = flight?.occupiedSeats ?? [
    "1B",
    "2C",
    "3A",
    "3F",
    "4D",
    "5B",
    "6E"
  ];

  function handleSeatSelection(seat) {

    if (occupiedSeats.includes(seat)) {
      return;
    }

    setSelectedSeats(previousSeats => {

      if (previousSeats.includes(seat)) {
        return previousSeats.filter(
          selectedSeat => selectedSeat !== seat
        );
      }

      if (previousSeats.length >= totalPassengers) {
        return previousSeats;
      }

      return [...previousSeats, seat];

    });

  }

  const remainingSeats =
    totalPassengers - selectedSeats.length;

  if (!flight) {
    return (
      <main className="flight-details-page">
        <section className="flight-details-card">
          <h2>No flight selected</h2>
          <p>Please select a flight before continuing.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="flight-details-page">

      <h1>Flight Details & Passenger Info</h1>

      <section className="flight-details-card">

        <h2>Flight Information</h2>

        <div className="flight-information">

          <div>
            <span>Departure</span>
            <h3>{flight.from}</h3>
            <p>{flight.departureTime}</p>
          </div>

          <div className="flight-direction">
            ✈
          </div>

          <div>
            <span>Destination</span>
            <h3>{flight.to}</h3>
            <p>{flight.arrivalTime}</p>
          </div>

        </div>

        <div className="flight-extra-information">

          <p>Flight Number: {flight.flightNumber}</p>
          <p>Date: {flight.date}</p>
          <p>Class: {ticketClass}</p>
          <p>Passengers: {totalPassengers}</p>

        </div>

      </section>

      <section className="flight-details-card">

        <h2>Food Options</h2>

        <p>Choose your meal for this flight.</p>

        <div className="meal-options">

          {mealOptions.map(meal => (
            <button
              type="button"
              key={meal}
              className={
                selectedMeal === meal
                  ? "meal-option selected-meal"
                  : "meal-option"
              }
              onClick={() => setSelectedMeal(meal)}
              aria-pressed={selectedMeal === meal}
            >
              {meal}
            </button>
          ))}

        </div>

        {selectedMeal && (
          <p className="meal-selection">
            Selected meal: {selectedMeal}
          </p>
        )}

      </section>

      <section className="flight-details-card">

        <h2>Choose Your Seats</h2>

        <p>
          Please select {totalPassengers}{" "}
          {totalPassengers === 1 ? "seat" : "seats"}.
        </p>

        <div className="seat-legend">

          <div className="seat-legend-item">
            <span className="available-seat-color"></span>
            Available
          </div>

          <div className="seat-legend-item">
            <span className="selected-seat-color"></span>
            Selected
          </div>

          <div className="seat-legend-item">
            <span className="occupied-seat-color"></span>
            Occupied
          </div>

        </div>

        <div className="aircraft-seat-map">

          <div className="aircraft-front">
            Front of aircraft
          </div>

          <div className="seat-column-letters">

            <span></span>

            {seatLetters.map(letter => (
              <span key={letter}>
                {letter}
              </span>
            ))}

          </div>

          {seatRows.map(row => (

            <div className="seat-row" key={row}>

              <span className="seat-row-number">
                {row}
              </span>

              {seatLetters.map(letter => {

                const seat = `${row}${letter}`;

                const isOccupied =
                  occupiedSeats.includes(seat);

                const isSelected =
                  selectedSeats.includes(seat);

                let seatClass = "seat-button";

                if (isOccupied) {
                  seatClass += " occupied-seat";
                } else if (isSelected) {
                  seatClass += " selected-seat";
                }

                return (
                  <button
                    type="button"
                    key={seat}
                    className={seatClass}
                    disabled={isOccupied}
                    onClick={() => handleSeatSelection(seat)}
                    aria-pressed={isSelected}
                    aria-label={
                      isOccupied
                        ? `Seat ${seat}, occupied`
                        : `Seat ${seat}`
                    }
                    title={
                      isOccupied
                        ? "Seat already occupied"
                        : `Seat ${seat}`
                    }
                  >
                    {isOccupied ? "×" : seat}
                  </button>
                );

              })}

            </div>

          ))}

        </div>

        <p className="seat-selection">
          Selected seats:{" "}
          {selectedSeats.length > 0
            ? selectedSeats.join(", ")
            : "None"}
        </p>

        <p className="seat-count" aria-live="polite">
          Seats selected: {selectedSeats.length}/{totalPassengers}
        </p>

        {remainingSeats > 0 ? (

          <p className="seat-count">
            Please select {remainingSeats} more{" "}
            {remainingSeats === 1 ? "seat" : "seats"}.
          </p>

        ) : (

          <p className="seat-selection-complete">
            All required seats have been selected.
          </p>

        )}

      </section>

      <section className="flight-details-card">

        <h2>Extra Baggage</h2>

        <p>Select additional baggage if needed.</p>

      </section>

      <section className="flight-price-summary">

        <span>Total</span>

        <strong>$0</strong>

      </section>

      <button
        type="button"
        className="flight-continue-button"
        disabled={selectedSeats.length !== totalPassengers}
      >
        Continue
      </button>

    </main>
  );
}

export default FlightDetails;
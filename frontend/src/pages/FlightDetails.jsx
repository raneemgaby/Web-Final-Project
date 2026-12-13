import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./FlightDetails.css";
import { getOccupiedSeats } from "../services/flightApi";
import {
  getSeatRows,
  seatLetters,
  isSeatValidForClass,
  getSeatPrice,
  calculateTotalSeatPrice
} from "../../../shared/seatLayout.js";
import {
  mealCategories,
  mealOptions,
  getMealPrice,
  calculateTotalMealPrice
} from "../../../shared/mealOptions.js";

function FlightDetails({ onContinue }) {
  const location = useLocation();
  const navigate = useNavigate();

  const flight = location.state?.flight;
  const selectedClass = location.state?.selectedClass ?? "economy";
  const ticket = flight?.classes?.[selectedClass];

  const ticketClass =
    selectedClass.charAt(0).toUpperCase() + selectedClass.slice(1);

  const adults = Number(location.state?.adults ?? 1);
  const children = Number(location.state?.children ?? 0);

  const totalPassengers = adults + children;

  const [selectedMeals, setSelectedMeals] = useState(
    Array(totalPassengers).fill("")
  );

  const [openMealMenu, setOpenMealMenu] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [seatsLoading, setSeatsLoading] = useState(true);
  const [seatsError, setSeatsError] = useState("");

  const [extraBaggage, setExtraBaggage] = useState(
    Array(totalPassengers).fill(0)
  );

  const [customBaggage, setCustomBaggage] = useState(
    Array(totalPassengers).fill("")
  );

  const [baggageErrors, setBaggageErrors] = useState(
    Array(totalPassengers).fill("")
  );

  const [customBaggageActive, setCustomBaggageActive] = useState(
    Array(totalPassengers).fill(false)
  );

  const cabinClasses = [
    { name: "VIP", value: "vip" },
    { name: "Comfort", value: "comfort" },
    { name: "Economy", value: "economy" }
  ];

  useEffect(() => {
    if (!flight?.id) {
      return;
    }

    const controller = new AbortController();

    async function loadSeats() {
      setSeatsLoading(true);
      setSeatsError("");
      setOccupiedSeats([]);
      setSelectedSeats([]);

      try {
        const seats = await getOccupiedSeats(
          flight.id,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setOccupiedSeats(seats);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setSeatsError(
            "Unable to load seats. Please reopen the flight."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setSeatsLoading(false);
        }
      }
    }

    loadSeats();

    return () => controller.abort();
  }, [flight?.id]);

  const baggageOptions = [0, 10, 20, 30];

  const includedBaggage = ticket?.checkedBaggage != null
    ? `${ticket.checkedBaggage} kg`
    : "Not specified";

  const passengers = [
    ...Array.from(
      { length: adults },
      (_, index) => `Adult ${index + 1}`
    ),
    ...Array.from(
      { length: children },
      (_, index) => `Child ${index + 1}`
    )
  ];

  const ticketPrice = Number(ticket?.price ?? 0);

  const ticketTotal = ticketPrice * totalPassengers;

  function getBaggagePrice(weight) {
    if (weight <= 10) {
      return weight * 3;
    }

    return 30 + (weight - 10) * 2.5;
  }

  const totalBaggageWeight = extraBaggage.reduce(
    (total, weight) => total + weight,
    0
  );

  const baggageTotal = extraBaggage.reduce(
    (total, weight) => total + getBaggagePrice(weight),
    0
  );

  const mealTotal = calculateTotalMealPrice(selectedMeals);

  const seatTotal = calculateTotalSeatPrice(selectedSeats);

  const totalPrice =
    ticketTotal + baggageTotal + mealTotal + seatTotal;

  function handleMealSelection(passengerIndex, meal) {
    setSelectedMeals(previousMeals =>
      previousMeals.map((previousMeal, index) =>
        index === passengerIndex
          ? meal
          : previousMeal
      )
    );

    setOpenMealMenu(null);
  }

  function handleBaggageSelection(
    passengerIndex,
    weight,
    isCustom = false
  ) {
    setExtraBaggage(previousBaggage =>
      previousBaggage.map((previousWeight, index) =>
        index === passengerIndex
          ? weight
          : previousWeight
      )
    );

    setCustomBaggageActive(previous =>
      previous.map((active, index) =>
        index === passengerIndex
          ? isCustom
          : active
      )
    );

    setBaggageErrors(previous =>
      previous.map((error, index) =>
        index === passengerIndex ? "" : error
      )
    );

    if (!isCustom) {
      setCustomBaggage(previous =>
        previous.map((value, index) =>
          index === passengerIndex ? "" : value
        )
      );
    }
  }

  function handleCustomBaggageChange(passengerIndex, value) {
    if (!/^[0-9]{0,2}$/.test(value)) {
      return;
    }

    setCustomBaggage(previous =>
      previous.map((weight, index) =>
        index === passengerIndex ? value : weight
      )
    );

    setBaggageErrors(previous =>
      previous.map((error, index) =>
        index === passengerIndex ? "" : error
      )
    );
  }

  function applyCustomBaggage(passengerIndex) {
    const value = customBaggage[passengerIndex];
    const weight = Number(value);

    if (
      !/^[0-9]{1,2}$/.test(value) ||
      !Number.isInteger(weight) ||
      weight < 1 ||
      weight > 30
    ) {
      setBaggageErrors(previous =>
        previous.map((error, index) =>
          index === passengerIndex
            ? "Please enter a whole number between 1 and 30 kg."
            : error
        )
      );

      return;
    }

    handleBaggageSelection(
      passengerIndex,
      weight,
      true
    );
  }

  function formatDate(date) {
    if (!date) {
      return "Unknown";
    }

    const [year, month, day] = date.split("T")[0].split("-");

    if (!year || !month || !day) {
      return "Unknown";
    }

    return `${day}/${month}/${year}`;
  }

  function formatPrice(price) {
    return price.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    });
  }

  function handleSeatSelection(seat) {
    if (
      seatsLoading ||
      seatsError ||
      occupiedSeats.includes(seat) ||
      !isSeatValidForClass(seat, selectedClass)
    ) {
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

  const canContinue =
    Boolean(flight && ticket) &&
    !seatsLoading &&
    !seatsError &&
    Number.isFinite(ticketPrice) &&
    ticketPrice > 0 &&
    ticket.seats >= totalPassengers &&
    selectedSeats.length === totalPassengers &&
    !selectedSeats.some(
      seat =>
        occupiedSeats.includes(seat) ||
        !isSeatValidForClass(seat, selectedClass)
    ) &&
    !baggageErrors.some(Boolean);

  function handleContinue() {
    if (!canContinue) {
      return;
    }

    const normalizedMeals = selectedMeals.map(meal =>
      mealOptions.includes(meal) ? meal : "Standard Meal"
    );

    const passengerSelections = passengers.map(
      (_, index) => ({
        seatNumber: selectedSeats[index],
        seatPrice: getSeatPrice(selectedSeats[index]),
        meal: normalizedMeals[index],
        mealPrice: getMealPrice(normalizedMeals[index]),
        extraBaggageWeight: extraBaggage[index],
        extraBaggagePrice: getBaggagePrice(extraBaggage[index])
      })
    );

    const bookingData = {
      ...location.state,
      flight,
      flightId: flight.id,
      departureFlight: {
        ...flight,
        departureDate: flight.departure.date,
        arrivalDate: flight.arrival.date
      },
      selectedClass,
      ticketClass,
      ticketClassId: ticket.id,
      adults,
      children,
      ticketCount: totalPassengers,
      ticketPrice,
      ticketTotal,
      selectedSeats,
      selectedMeals: normalizedMeals,
      extraBaggage,
      extraBaggageWeight: totalBaggageWeight,
      baggageTotal,
      mealTotal,
      seatTotal,
      totalPrice,
      currency: "USD",
      passengerSelections
    };

    onContinue(bookingData, totalPassengers);
  }

  if (!flight || !ticket) {
    return (
      <main className="flight-details-page">
        <section className="flight-details-card">
          <h2>No flight selected</h2>

          <p>
            Please select a flight and ticket class before continuing.
          </p>

          <button
            type="button"
            className="flight-continue-button"
            onClick={() => navigate("/results")}
          >
            Back to Search Results
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="flight-details-page">

      <h1>Flight Details & Passenger Info</h1>

      {/* Flight information */}

      <section className="flight-details-card">

        <h2>Flight Information</h2>

        <div className="flight-information">

          <div>
            <span>Departure</span>
            <h3>{flight.departure.city}</h3>
            <p>{flight.departure.airport}</p>
            <p>{flight.departure.time}</p>
          </div>

          <div className="flight-direction">
            ✈
          </div>

          <div>
            <span>Destination</span>
            <h3>{flight.arrival.city}</h3>
            <p>{flight.arrival.airport}</p>
            <p>{flight.arrival.time}</p>
          </div>

        </div>

        <div className="flight-extra-information">

          <p>Airline: {flight.airline}</p>

          <p>Flight Number: {flight.flightNumber}</p>

          <p>
            Date: {formatDate(
              flight.departure.date ??
              location.state?.departureDate
            )}
          </p>

          <p>Class: {ticketClass}</p>

          <p>Passengers: {totalPassengers}</p>

          <p>Price per ticket: {formatPrice(ticketPrice)}</p>

        </div>

      </section>

      {/* Food options */}

      <section className="flight-details-card">

        <h2>Food Options</h2>

        <p>Choose a meal for each passenger.</p>

        {passengers.map((passenger, passengerIndex) => (
          <div className="passenger-meal" key={passenger}>

            <h3>{passenger}</h3>

            <div
              className="meal-menu-grid"
              role="group"
              aria-label={`Meal options for ${passenger}`}
            >

              <button
                type="button"
                className={
                  selectedMeals[passengerIndex] === "No Meal"
                    ? "meal-option no-meal-option selected-meal"
                    : "meal-option no-meal-option"
                }
                onClick={() =>
                  handleMealSelection(passengerIndex, "No Meal")
                }
                aria-pressed={
                  selectedMeals[passengerIndex] === "No Meal"
                }
              >
                <span>No Meal</span>

                <span className="free-meal-label">
                  Free
                </span>
              </button>

              {mealCategories.map(category => {

                const menuId =
                  `${passengerIndex}-${category.name}`;

                const isOpen = openMealMenu === menuId;

                const isSelected = category.dishes.some(
                  dish =>
                    dish.name === selectedMeals[passengerIndex]
                );

                return (
                  <div
                    className="meal-category"
                    key={category.name}
                    onPointerEnter={event => {
                      if (event.pointerType === "mouse") {
                        setOpenMealMenu(menuId);
                      }
                    }}
                    onPointerLeave={event => {
                      if (
                        event.pointerType === "mouse" &&
                        !event.currentTarget
                          .querySelector(".meal-dish-list")
                          ?.contains(document.activeElement)
                      ) {
                        setOpenMealMenu(previous =>
                          previous === menuId ? null : previous
                        );
                      }
                    }}
                    onBlur={event => {
                      if (
                        !event.currentTarget.contains(
                          event.relatedTarget
                        )
                      ) {
                        setOpenMealMenu(previous =>
                          previous === menuId ? null : previous
                        );
                      }
                    }}
                    onKeyDown={event => {
                      if (event.key === "Escape") {
                        event.preventDefault();

                        event.currentTarget
                          .querySelector(".meal-category-button")
                          .focus();

                        setOpenMealMenu(null);
                      }
                    }}
                  >

                    <button
                      type="button"
                      className={
                        isSelected || isOpen
                          ? "meal-option meal-category-button selected-meal"
                          : "meal-option meal-category-button"
                      }
                      onClick={event => {
                        if (
                          event.nativeEvent.pointerType === "mouse"
                        ) {
                          setOpenMealMenu(menuId);
                        } else {
                          setOpenMealMenu(previous =>
                            previous === menuId ? null : menuId
                          );
                        }
                      }}
                      aria-expanded={isOpen}
                    >
                      <span>{category.name}</span>

                      <span
                        className={
                          isOpen
                            ? "meal-arrow meal-arrow-open"
                            : "meal-arrow"
                        }
                        aria-hidden="true"
                      >
                        &#9662;
                      </span>
                    </button>

                    {isOpen && (
                      <div className="meal-dish-list">

                        {category.dishes.map(dish => (
                          <button
                            type="button"
                            key={dish.name}
                            className={
                              selectedMeals[passengerIndex] === dish.name
                                ? "meal-dish-option selected-dish"
                                : "meal-dish-option"
                            }
                            aria-pressed={
                              selectedMeals[passengerIndex] === dish.name
                            }
                            onClick={event => {
                              event.currentTarget
                                .closest(".meal-category")
                                .querySelector(".meal-category-button")
                                .focus();

                              handleMealSelection(
                                passengerIndex,
                                dish.name
                              );
                            }}
                          >

                            <span>{dish.name}</span>

                            {dish.halal !== undefined && (
                              <span
                                className={
                                  dish.halal
                                    ? "halal-label"
                                    : "non-halal-label"
                                }
                              >
                                {dish.halal
                                  ? "(Halal)"
                                  : "(Non-Halal)"}
                              </span>
                            )}

                            <span className="meal-price">
                              {formatPrice(dish.price)}
                            </span>

                          </button>
                        ))}

                      </div>
                    )}

                  </div>
                );
              })}

            </div>

            <p className="meal-selection" aria-live="polite">
              Selected meal:{" "}
              {selectedMeals[passengerIndex] ||
                "None (Standard Meal by default)"}
              {" — "}
              {formatPrice(
                getMealPrice(selectedMeals[passengerIndex])
              )}
            </p>

          </div>
        ))}

        <div
          className="passenger-baggage-total"
          aria-live="polite"
        >
          <span>Total meal cost:</span>

          <strong>
            {formatPrice(mealTotal)}
          </strong>
        </div>

      </section>

      {/* Seat selection */}

      <section className="flight-details-card">

        <h2>Choose Your Seats</h2>

        {seatsLoading && (
          <p role="status">
            Loading available seats...
          </p>
        )}

        {seatsError && (
          <p role="alert">
            {seatsError}
          </p>
        )}

        <p>
          Please select {totalPassengers}{" "}
          {totalPassengers === 1 ? "seat" : "seats"} in{" "}
          {selectedClass === "vip" ? "VIP" : ticketClass} class.
        </p>

        <p className="window-seat-information">
          Window seats (A and F) cost an additional $10 per
          passenger. All other seats are free.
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

          <div className="seat-legend-item">
            <span className="unavailable-seat-color"></span>
            Unavailable
          </div>

        </div>

        <div className="aircraft-seat-map">

          <div className="aircraft-front">
            Front of aircraft
          </div>

          {cabinClasses.map(cabin => {

            const isCurrentClass =
              selectedClass === cabin.value;

            return (
              <div
                key={cabin.value}
                className={
                  isCurrentClass
                    ? "seat-cabin active-cabin"
                    : "seat-cabin unavailable-cabin"
                }
              >

                <div className="seat-cabin-header">

                  <h3>{cabin.name}</h3>

                  <span>
                    {isCurrentClass
                      ? "Your ticket class"
                      : "Unavailable"}
                  </span>

                </div>

                {getSeatRows(cabin.value).map(row => (

                  <div className="seat-row" key={row}>

                    <span className="seat-row-number">
                      {row}
                    </span>

                    {seatLetters.map(letter => {

                      const seat = `${row}${letter}`;

                      const seatPrice = getSeatPrice(seat);

                      const isOccupied =
                        occupiedSeats.includes(seat);

                      const isSelected =
                        selectedSeats.includes(seat);

                      let seatClass = "seat-button";

                      if (!isCurrentClass) {
                        seatClass += " unavailable-seat";
                      } else if (isOccupied) {
                        seatClass += " occupied-seat";
                      } else if (isSelected) {
                        seatClass += " selected-seat";
                      }

                      const seatDescription =
                        !isCurrentClass
                          ? `Seat ${seat}, unavailable for your ticket class`
                          : isOccupied
                            ? `Seat ${seat}, occupied`
                            : seatPrice > 0
                              ? `Seat ${seat}, window seat, ${formatPrice(seatPrice)} extra`
                              : `Seat ${seat}, free`;

                      return (
                        <button
                          type="button"
                          key={seat}
                          className={seatClass}
                          disabled={
                            !isCurrentClass ||
                            seatsLoading ||
                            Boolean(seatsError) ||
                            isOccupied ||
                            (!isSelected &&
                              selectedSeats.length >= totalPassengers)
                          }
                          onClick={() =>
                            handleSeatSelection(seat)
                          }
                          aria-pressed={isSelected}
                          aria-label={seatDescription}
                          title={seatDescription}
                        >

                          <span>
                            {isCurrentClass && isOccupied
                              ? "×"
                              : seat}
                          </span>

                          {!isOccupied && seatPrice > 0 && (
                            <span className="window-seat-price">
                              +{formatPrice(seatPrice)}
                            </span>
                          )}

                        </button>
                      );

                    })}

                  </div>

                ))}

              </div>
            );

          })}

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

        <div
          className="passenger-baggage-total"
          aria-live="polite"
        >

          <span>Total seat cost:</span>

          <strong>
            {formatPrice(seatTotal)}
          </strong>

        </div>

      </section>

      {/* Extra baggage */}

      <section className="flight-details-card">

        <h2>Extra Baggage</h2>

        <p>
          Each ticket includes {includedBaggage} of checked baggage.
          Add more if needed.
        </p>

        {passengers.map((passenger, passengerIndex) => {

          const customWeight = Number(
            customBaggage[passengerIndex]
          );

          const isValidCustomWeight =
            /^[0-9]{1,2}$/.test(
              customBaggage[passengerIndex]
            ) &&
            Number.isInteger(customWeight) &&
            customWeight >= 1 &&
            customWeight <= 30;

          return (

            <div
              className="passenger-baggage"
              key={passenger}
            >

              <div className="passenger-baggage-header">

                <h3>{passenger}</h3>

                <span>
                  {formatPrice(
                    getBaggagePrice(extraBaggage[passengerIndex])
                  )}
                </span>

              </div>

              <div
                className="baggage-options"
                role="group"
                aria-label={`Extra baggage for ${passenger}`}
              >

                {baggageOptions.map(weight => {

                  const isSelected =
                    extraBaggage[passengerIndex] === weight &&
                    !customBaggageActive[passengerIndex];

                  return (

                    <button
                      type="button"
                      key={weight}
                      className={
                        isSelected
                          ? "baggage-option selected-baggage"
                          : "baggage-option"
                      }
                      onClick={() =>
                        handleBaggageSelection(
                          passengerIndex,
                          weight
                        )
                      }
                      aria-pressed={isSelected}
                    >

                      <strong>
                        {weight === 0
                          ? "No extra"
                          : `+${weight} kg`}
                      </strong>

                      <span>
                        {formatPrice(getBaggagePrice(weight))}
                      </span>

                    </button>

                  );

                })}

              </div>

              <div
                className={
                  customBaggageActive[passengerIndex]
                    ? "custom-baggage selected-custom-baggage"
                    : "custom-baggage"
                }
              >

                <label
                  htmlFor={`custom-baggage-${passengerIndex}`}
                >
                  Custom extra baggage
                </label>

                <div className="custom-baggage-input-row">

                  <input
                    id={`custom-baggage-${passengerIndex}`}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={2}
                    placeholder="Enter weight"
                    value={customBaggage[passengerIndex]}
                    onChange={event =>
                      handleCustomBaggageChange(
                        passengerIndex,
                        event.target.value
                      )
                    }
                    aria-invalid={
                      Boolean(baggageErrors[passengerIndex])
                    }
                  />

                  <span>kg</span>

                  <button
                    type="button"
                    className="custom-baggage-apply"
                    onClick={() =>
                      applyCustomBaggage(passengerIndex)
                    }
                  >
                    Apply
                  </button>

                </div>

                <p className="custom-baggage-hint">
                  Minimum 1 kg · Maximum 30 kg
                </p>

                <p className="custom-baggage-hint">
                  First 10 kg: $3/kg.
                  Additional weight: $2.50/kg.
                </p>

                {isValidCustomWeight && (
                  <p className="custom-baggage-price">
                    Custom baggage price:{" "}
                    {formatPrice(getBaggagePrice(customWeight))}
                  </p>
                )}

                {baggageErrors[passengerIndex] && (
                  <p
                    className="custom-baggage-error"
                    role="alert"
                  >
                    {baggageErrors[passengerIndex]}
                  </p>
                )}

              </div>

              <p className="passenger-baggage-selection">
                Selected extra baggage:{" "}
                {extraBaggage[passengerIndex]} kg
              </p>

            </div>

          );

        })}

        <div
          className="passenger-baggage-total"
          aria-live="polite"
        >

          <span>
            Total extra baggage: {totalBaggageWeight} kg
          </span>

          <strong>
            {formatPrice(baggageTotal)}
          </strong>

        </div>

      </section>

      {/* Total price */}

      <section
        className="flight-price-summary"
        aria-live="polite"
      >

        <span className="flight-price-description">
          {ticketClass} ticket × {totalPassengers}{" "}
          ({formatPrice(ticketTotal)})
          {" + extra baggage "}
          {formatPrice(baggageTotal)}
          {" + meals "}
          {formatPrice(mealTotal)}
          {" + seat selection "}
          {formatPrice(seatTotal)}
        </span>

        <strong>
          Total {formatPrice(totalPrice)}
        </strong>

      </section>

      {ticket.seats < totalPassengers && (
        <p role="alert">
          There are not enough available seats in this ticket class.
        </p>
      )}

      <button
        type="button"
        className="flight-continue-button"
        disabled={!canContinue}
        onClick={handleContinue}
      >
        Continue
      </button>

    </main>
  );
}

export default FlightDetails;
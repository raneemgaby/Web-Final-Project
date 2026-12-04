import FlightDetails from "./FlightDetails";
import { useState, useEffect } from "react";
import TicketOption from "./TicketOption";
function FlightCard({ flight, displayFilter, currency, exchangeRate }) {
  const [selectedClass, setSelectedClass] = useState("economy");
  const [showDetails, setShowDetails] = useState(false);
  const allTicketClasses = [
  { key: "economy", label: "Economy" },
  { key: "comfort", label: "Comfort" },
  { key: "vip", label: "VIP" }
  ];
  const ticketClasses = allTicketClasses.filter((ticket) => {
  return (
    displayFilter === "All" ||
    ticket.label === displayFilter
    );
  });
  // Select the visible class automatically
  useEffect(() => {
    if (displayFilter !== "All") {
      setSelectedClass(displayFilter.toLowerCase());
    } else {
      setSelectedClass("economy");
    }
  }, [displayFilter]);
  const currencyCodes = {
    USD: "USD",
    TL: "TRY",
    EURO: "EUR"
  };

  function formatPrice(price) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCodes[currency],
      maximumFractionDigits: 2
    }).format(price * exchangeRate);
  }

  return (
    <div className="flight-card">
      <div className="flight-header">
        <div>
          <h3>{flight.logo} {flight.airline}</h3>
          <p>{flight.flightNumber}</p>
        </div>
      </div>
      <div className="flight-route">
        <div className="airport">
          <h2>{flight.departure.time}</h2>
          <p>{flight.departure.airport}</p>
          <span>{flight.departure.city}</span>
        </div>
        <div className="flight-duration">
          <p>
            {Math.floor(flight.duration / 60)}h{" "}
            {flight.duration % 60}m
          </p>

          <div className="route-line">✈</div>

          <span>
            {flight.stops === 0
              ? "Non-stop"
              : `${flight.stops} stop`}
          </span>
        </div>
        <div className="airport">
          <h2>{flight.arrival.time}</h2>
          <p>{flight.arrival.airport}</p>
          <span>{flight.arrival.city}</span>
        </div>
      </div>

      <div className="ticket-options">
        {ticketClasses.map((ticket) => {

          const option = flight.classes[ticket.key];

          return (
            <TicketOption
              key={ticket.key}
              flightClass={ticket.label}
              formattedPrice={formatPrice(option.price)}
              seats={option.seats}
              selected={selectedClass === ticket.key}
              onSelect={() => setSelectedClass(ticket.key)}
            />
          );
        })}

      </div>
      <button
        type="button"
        className="flight-details-button"
        aria-expanded={showDetails}
        onClick={() => setShowDetails((prev) => !prev)}
      >
        {showDetails
          ? "Hide Flight Details ▲"
          : "View Flight Details ▼"}
      </button>

      {showDetails && (
        <FlightDetails
          flight={flight}
          selectedClass={selectedClass}
        />
      )}
      <button
        className="select-flight-button"
        onClick={() => {
          console.log("Selected flight:", flight.id);
          console.log("Selected class:", selectedClass);
        }}
      >
        Select Flight
      </button>
    </div>
  );
}
export default FlightCard;
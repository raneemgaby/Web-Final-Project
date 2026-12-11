
import { useState } from "react";
import "./TrackingPage.css";

const API_URL = import.meta.env.VITE_API_URL;

function TrackingPage() {
  const [flightNumber, setFlightNumber] = useState("");
  const [searchedFlight, setSearchedFlight] = useState("");
  const [flightResult, setFlightResult] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function handleFlightNumberChange(event) {
    setFlightNumber(event.target.value.toUpperCase());
    setSearchedFlight("");
    setFlightResult(null);
    setError("");
  }

  function formatFlightNumber(value) {
    return value.replace(/\s/g, "").toUpperCase();
  }

  function validateFlightNumber(value) {
    const pattern =
      /^(?:[A-Z]{2}|[A-Z][0-9]|[0-9][A-Z])[0-9]{1,5}$/;

    return pattern.test(value);
  }

  async function handleSearch(event) {
    event.preventDefault();

    setError("");
    setSearchedFlight("");
    setFlightResult(null);

    const formattedFlightNumber =
      formatFlightNumber(flightNumber);

    if (!formattedFlightNumber) {
      setError("Please enter a flight number.");
      return;
    }

    if (!validateFlightNumber(formattedFlightNumber)) {
      setError(
        "Please enter a valid flight number (e.g. CA 20001)."
      );
      return;
    }

    const airlineCode = formattedFlightNumber.slice(0, 2);
    const flightDigits = formattedFlightNumber.slice(2);

    const displayFlightNumber =
      `${airlineCode} ${flightDigits}`;

    setFlightNumber(displayFlightNumber);
    setSearchedFlight(displayFlightNumber);
    setIsLoading(true);

    try {
      if (!API_URL) {
        throw new Error("Flight API is not configured.");
      }

      const response = await fetch(
        `${API_URL}/flights/tracking/${encodeURIComponent(formattedFlightNumber)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to retrieve flight information."
        );
      }

      if (!Array.isArray(data.flights)) {
        throw new Error("Invalid flight information received.");
      }

      setFlightResult(data.flights[0] || null);
    } catch (err) {
      setError(
        err.message || "Unable to connect to the server."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="tracking-page">

      <h1>Flight Tracking</h1>

      <p className="tracking-description">
        Enter your flight number to check its information.
      </p>

      <form
        className="tracking-form"
        onSubmit={handleSearch}
      >

        <label htmlFor="flight-number">
          Flight Number
        </label>

        <input
          id="flight-number"
          type="text"
          placeholder="e.g. CA 20001"
          value={flightNumber}
          onChange={handleFlightNumberChange}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? "flight-number-error" : undefined
          }
          disabled={isLoading}
          required
        />

        {error && (
          <p
            id="flight-number-error"
            className="tracking-error"
            role="alert"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!flightNumber.trim() || isLoading}
        >
          {isLoading ? "Searching..." : "Track Flight"}
        </button>

      </form>

      {searchedFlight && !flightResult && !isLoading && !error && (
        <section className="tracking-result">

          <h2>Flight {searchedFlight}</h2>

          <p>No matching flight was found.</p>

        </section>
      )}

      {flightResult && (
        <section className="tracking-result">

          <div className="tracking-result-header">

            <div>
              <h2>{flightResult.flightNumber}</h2>

              <p className="tracking-airline">
                {flightResult.airline || "Airline unavailable"}
              </p>
            </div>

          </div>

          <div className="tracking-flight-route">

            <div className="tracking-airport">

              <span>Departure</span>

              <h3>
                {flightResult.departure.city}
                {" "}
                ({flightResult.departure.airport})
              </h3>

              <strong>
                {flightResult.departure.time}
              </strong>

              <p>{flightResult.departure.date}</p>

            </div>

            <span
              className="tracking-airplane"
              aria-hidden="true"
            >
              ✈
            </span>

            <div className="tracking-airport">

              <span>Arrival</span>

              <h3>
                {flightResult.arrival.city}
                {" "}
                ({flightResult.arrival.airport})
              </h3>

              <strong>
                {flightResult.arrival.time}
              </strong>

              <p>{flightResult.arrival.date}</p>

            </div>

          </div>

          <div className="tracking-status-row">
            <span>Aircraft</span>
            <strong>{flightResult.aircraft}</strong>
          </div>

          <div className="tracking-status-row">
            <span>Duration</span>
            <strong>
              {Math.floor(flightResult.duration / 60)}h
              {" "}
              {flightResult.duration % 60}m
            </strong>
          </div>

          <div className="tracking-status-row">
            <span>Stops</span>
            <strong>
              {flightResult.stops === 0
                ? "Non-stop"
                : flightResult.stops}
            </strong>
          </div>

          <div className="tracking-status-row">

            <span>Flight status</span>

            <strong>
              {flightResult.status || "Live status unavailable"}
            </strong>

          </div>

        </section>
      )}

    </main>
  );
}

export default TrackingPage;

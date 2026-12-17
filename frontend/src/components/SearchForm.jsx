import { DatePicker } from "./DatePicker";
import "./TravelCalendar.css";
import { useState, useEffect } from "react";
import { getAirports } from "../services/airportApi";
import { AirportAutocomplete } from "./AirportAutocomplete";
const MAX_PASSENGERS = 9;
function SearchForm({ searchData, onSearch, onClear }) {
  const [airports, setAirports] = useState([]);
  const [formData, setFormData] = useState({
    ...searchData
  });
  const [error, setError] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [isLoadingAirports, setIsLoadingAirports] = useState(true);
  const totalPassengers =
    Number(formData.adults) + Number(formData.children);
  const isPassengerLimitReached =
    totalPassengers >= MAX_PASSENGERS;
  const now = new Date();

  const today = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  ).toISOString().split("T")[0];
  //loads airports from the backend when the component mounts.
  useEffect(() => {
    let ignore = false;

    async function loadAirports() {
      try {
        const data = await getAirports();

        if (!ignore) {
          setAirports(data);
        }
      } catch (error) {
        if (!ignore) {
          setError(`Unable to load airports: ${error.message}`);
        }
      } finally {
        if (!ignore) {
          setIsLoadingAirports(false);
        }
      }
    }

    loadAirports();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    setFormData({ ...searchData });
  }, [searchData]);
  //changes to the date
 function handleDepartureChange(value) {
    setFormData((previous) => ({
      ...previous,
      departureDate: value
    }));

    setError("");
  }

  function handleAirportChange(name, value) {
    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");
  }

  function changePassengers(type, amount) {
    setFormData((previous) => {
      const total =
        Number(previous.adults) + Number(previous.children);

      if (amount > 0 && total >= MAX_PASSENGERS) {
        return previous;
      }

      return {
        ...previous,
        [type]: Math.max(
          type === "adults" ? 1 : 0,
          Number(previous[type]) + amount
        )
      };
    });

  setError("");
}

  function handleSubmit(event) {
    event.preventDefault();

    if (isLoadingAirports || airports.length === 0) {
      setError("Airports are not available yet.");
      return;
    }

    if (!formData.from || !formData.to || !formData.departureDate) {
      setError("Please fill in all required fields.");
      return;
    }

    if (formData.from === formData.to) {
      setError("Departure and destination must be different.");
      return;
    }
    if (formData.departureDate < today) {
      setError("Departure date cannot be in the past.");
      return;
    }

    if (
      formData.returnDate &&
      formData.returnDate < formData.departureDate
    ) {
      setError("Return date cannot be before departure date.");
      return;
    }

    const adults = Number(formData.adults);
    const children = Number(formData.children);

    if (
      !Number.isInteger(adults) ||
      !Number.isInteger(children) ||
      adults < 1 ||
      children < 0 ||
      adults + children > MAX_PASSENGERS
    ) {
     setError(
      `Please enter a valid number of passengers (maximum ${MAX_PASSENGERS}).`
    );
    }

    const selectedFrom = airports.find(
      (airport) => airport.code === formData.from
    );

    const selectedTo = airports.find(
      (airport) => airport.code === formData.to
    );

    if (!selectedFrom || !selectedTo) {
      setError("Please select valid departure and destination airports.");
      return;
    }
    // passes the validated info to the parent component through onSearch
    setError("");

    onSearch({
      ...formData,
      from: selectedFrom.code,
      to: selectedTo.code,
      adults,
      children
    });
  }

  function handleClear() {
    setFormData({
      from: "",
      to: "",
      departureDate: "",
      returnDate: "",
      adults: 1,
      children: 0
    });
    setResetKey((previous) => previous + 1);

    setError("");
    // Reset form inputs, autocomplete and search results.
    onClear();
  }

  return (
    <form
      className="search-edit-form"
      onSubmit={handleSubmit}
    >
      <div className="search-form-fields">
        <AirportAutocomplete
          label="From"
          name="from"
          value={formData.from}
          airports={airports}
          onChange={(value) => handleAirportChange("from", value)}
          resetKey={resetKey}
        />

        <AirportAutocomplete
          label="Destination"
          name="to"
          value={formData.to}
          airports={airports}
          onChange={(value) => handleAirportChange("to", value)}
          resetKey={resetKey}
      />
      

        <div className="search-form-field">
          <label htmlFor="departureDate">Leaving Date</label>

          <DatePicker
            key={resetKey}
            id="departureDate"
            value={formData.departureDate}
            minDate={new Date(`${today}T00:00:00`)}
            onChange={handleDepartureChange}
            calendarClassName="home-travel-calendar"
          />
        </div>

        <div className="search-form-field">
          <label>Adults</label>

          <div className="search-passenger-counter">
            <button
              type="button"
              //Disabled when there is only one adult or fewer.
              disabled={Number(formData.adults) <= 1}
              onClick={() => changePassengers("adults", -1)}
            >
              −
            </button>

            <span>{formData.adults}</span>

            <button
              type="button"
              aria-label="Add adult"
              disabled={isPassengerLimitReached}
              onClick={() => changePassengers("adults", 1)}
            >
              +
            </button>
          </div>
        </div>

        <div className="search-form-field">
          <label>Children</label>

          <div className="search-passenger-counter">
            <button
              type="button"
              disabled={Number(formData.children) <= 0}
              onClick={() => changePassengers("children", -1)}
            >
              −
            </button>

            <span>{formData.children}</span>

            <button
              type="button"
              aria-label="Add child"
              disabled={isPassengerLimitReached}
              onClick={() => changePassengers("children", 1)}
            >
              +
            </button>
          </div>
        </div>
      </div>
      <p className="search-passenger-info" aria-live="polite">
        Total passengers: {totalPassengers} / {MAX_PASSENGERS}

        {isPassengerLimitReached && (
          <span> — Maximum passenger limit reached.</span>
        )}
      </p>
     {isLoadingAirports && (
      <p role="status">Loading airports...</p>
     )}

    {!isLoadingAirports && airports.length === 0 && (
      <p role="alert" className="search-error">
        Airports are unavailable. Check the backend connection.
      </p>
    )}

    {error && (
      <p role="alert" className="search-error">
        {error}
      </p>
    )}

      <div className="search-form-actions">
        <button
          type="submit"
          className="search-submit-button"
          disabled={isLoadingAirports || airports.length === 0}
        >
          Search Flights
        </button>
        <button
          type="button"
          className="search-clear-button"
          onClick={handleClear}
        >
          Clear All
        </button>
      </div>

    </form>
  );
}

export default SearchForm;

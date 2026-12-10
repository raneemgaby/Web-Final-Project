import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Calendar from "../components/Calendar";
import "./HomePage.css";

function HomePage() {
    const navigate = useNavigate();

    const [tripType, setTripType] = useState("one-way");
    const [from, setFrom] = useState("");
    const [to, setTo] = useState("");
    const [departureDate, setDepartureDate] = useState("");
    const [returnDate, setReturnDate] = useState("");
    const [departureInput, setDepartureInput] = useState("");
    const [returnInput, setReturnInput] = useState("");
    const [adults, setAdults] = useState(1);
    const [children, setChildren] = useState(0);
    const [error, setError] = useState("");
    const [showCalendar, setShowCalendar] = useState("");

    function handleTripTypeChange(type) {
        setTripType(type);
        setShowCalendar("");
        setError("");

        if (type === "one-way") {
            setReturnDate("");
            setReturnInput("");
        }
    }

    function formatDisplayDate(date) {
        if (!date) {
            return "";
        }

        return date.split("-").reverse().join("/");
    }

    function parseDate(value) {
        const pattern = /^\d{2}\/\d{2}\/\d{4}$/;

        if (!pattern.test(value)) {
            return "";
        }

        const [day, month, year] = value.split("/").map(Number);

        const date = new Date(year, month - 1, day);

        if (
            date.getDate() !== day ||
            date.getMonth() !== month - 1 ||
            date.getFullYear() !== year
        ) {
            return "";
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (date < today) {
            return "";
        }

        return value.split("/").reverse().join("-");
    }

    function handleDepartureInput(value) {
        setDepartureInput(value);
        setShowCalendar("");
        setError("");

        const date = parseDate(value);

        setDepartureDate(date);

        if (!date || (returnDate && returnDate < date)) {
            setReturnDate("");
            setReturnInput("");
        }
    }

    function handleReturnInput(value) {
        setReturnInput(value);
        setShowCalendar("");
        setError("");

        const date = parseDate(value);

        if (!date || date < departureDate) {
            setReturnDate("");
            return;
        }

        setReturnDate(date);
    }

    function handleDepartureSelect(date) {
        setDepartureDate(date);
        setDepartureInput(formatDisplayDate(date));

        if (returnDate && returnDate < date) {
            setReturnDate("");
            setReturnInput("");
        }

        setShowCalendar("");
        setError("");
    }

    function handleReturnSelect(date) {
        setReturnDate(date);
        setReturnInput(formatDisplayDate(date));
        setShowCalendar("");
        setError("");
    }

    function handleSearch(event) {
        event.preventDefault();

        setError("");

        if (!from.trim() || !to.trim()) {
            setError("Please enter both airports.");
            return;
        }

        if (from.trim().toUpperCase() === to.trim().toUpperCase()) {
            setError("Departure and destination cannot be the same.");
            return;
        }

        if (!departureDate) {
            setError("Please enter a valid departure date in DD/MM/YYYY format. Past dates are not allowed.");
            return;
        }

        if (tripType === "round-trip" && !returnDate) {
            setError("Please enter a valid return date on or after the departure date.");
            return;
        }

        if (returnDate && returnDate < departureDate) {
            setError("Return date cannot be before departure date.");
            return;
        }

        navigate("/search-results", {
            state: {
                from: from.trim().toUpperCase(),
                to: to.trim().toUpperCase(),
                departureDate,
                returnDate,
                adults,
                children
            }
        });
    }

    return (
        <main className="home-page">

            <section className="home-hero">
                <h1>Welcome to Cloud Airlines</h1>
                <p>Your next journey starts here.</p>
            </section>

            <form className="home-search-form" onSubmit={handleSearch}>

                <h2>Find Your Flight</h2>

                <div className="trip-type-selector">

                    <button
                        type="button"
                        className={
                            tripType === "one-way"
                                ? "trip-type-button active"
                                : "trip-type-button"
                        }
                        onClick={() => handleTripTypeChange("one-way")}
                    >
                        One-way
                    </button>

                    <button
                        type="button"
                        className={
                            tripType === "round-trip"
                                ? "trip-type-button active"
                                : "trip-type-button"
                        }
                        onClick={() => handleTripTypeChange("round-trip")}
                    >
                        Round-trip
                    </button>

                </div>

                <div className="home-search-row">

                    <div className="home-search-field">
                        <label>From</label>

                        <input
                            type="text"
                            placeholder="Departure airport"
                            value={from}
                            onChange={event => setFrom(event.target.value)}
                            required
                        />
                    </div>

                    <div className="home-search-field">
                        <label>To</label>

                        <input
                            type="text"
                            placeholder="Destination airport"
                            value={to}
                            onChange={event => setTo(event.target.value)}
                            required
                        />
                    </div>

                </div>

                <div className="home-search-row">

                    <div className="home-search-field">
                        <label htmlFor="departure-date">
                            Departure Date
                        </label>

                        <div className="date-input-group">

                            <input
                                id="departure-date"
                                type="text"
                                placeholder="DD/MM/YYYY"
                                maxLength={10}
                                value={departureInput}
                                onChange={event =>
                                    handleDepartureInput(event.target.value)
                                }
                            />

                            <button
                                type="button"
                                className="calendar-toggle-button"
                                aria-label="Open departure calendar"
                                onClick={() => setShowCalendar(
                                    showCalendar === "departure"
                                        ? ""
                                        : "departure"
                                )}
                            >
                                📅
                            </button>

                        </div>

                        {departureInput.length === 10 && !departureDate && (
                            <p className="date-input-error">
                                Please enter a valid date that is not in the past.
                            </p>
                        )}

                        {showCalendar === "departure" && (
                            <Calendar
                                value={departureDate}
                                onDateSelect={handleDepartureSelect}
                            />
                        )}

                    </div>

                    {tripType === "round-trip" && (

                        <div className="home-search-field">
                            <label htmlFor="return-date">
                                Return Date
                            </label>

                            <div className="date-input-group">

                                <input
                                    id="return-date"
                                    type="text"
                                    placeholder={
                                        departureDate
                                            ? "DD/MM/YYYY"
                                            : "Select departure first"
                                    }
                                    maxLength={10}
                                    value={returnInput}
                                    disabled={!departureDate}
                                    onChange={event =>
                                        handleReturnInput(event.target.value)
                                    }
                                />

                                <button
                                    type="button"
                                    className="calendar-toggle-button"
                                    aria-label="Open return calendar"
                                    disabled={!departureDate}
                                    onClick={() => setShowCalendar(
                                        showCalendar === "return"
                                            ? ""
                                            : "return"
                                    )}
                                >
                                    📅
                                </button>

                            </div>

                            {returnInput.length === 10 && !returnDate && (
                                <p className="date-input-error">
                                    Enter a valid date on or after departure.
                                </p>
                            )}

                            {departureDate && showCalendar === "return" && (
                                <Calendar
                                    value={returnDate}
                                    minDate={departureDate}
                                    onDateSelect={handleReturnSelect}
                                />
                            )}

                            {returnInput && (
                                <button
                                    type="button"
                                    className="clear-return-date"
                                    onClick={() => {
                                        setReturnDate("");
                                        setReturnInput("");
                                        setShowCalendar("");
                                        setError("");
                                    }}
                                >
                                    Clear return date
                                </button>
                            )}

                        </div>

                    )}

                </div>

                <div className="home-search-row">

                    <div className="home-search-field">
                        <label>Adults</label>

                        <input
                            type="number"
                            min="1"
                            value={adults}
                            onChange={event =>
                                setAdults(Number(event.target.value))
                            }
                            required
                        />
                    </div>

                    <div className="home-search-field">
                        <label>Children</label>

                        <input
                            type="number"
                            min="0"
                            value={children}
                            onChange={event =>
                                setChildren(Number(event.target.value))
                            }
                            required
                        />
                    </div>

                </div>

                {error && (
                    <p className="home-search-error">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    className="home-search-button"
                >
                    Search Flights
                </button>

            </form>

        </main>
    );
}

export default HomePage;
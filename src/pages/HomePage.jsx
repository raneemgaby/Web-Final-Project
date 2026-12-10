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
        }
    }

    function formatDisplayDate(date) {
        if (!date) {
            return "";
        }

        return date.split("-").reverse().join("/");
    }

    function handleDepartureSelect(date) {
        setDepartureDate(date);

        if (returnDate && returnDate < date) {
            setReturnDate("");
        }

        setShowCalendar("");
        setError("");
    }

    function handleReturnSelect(date) {
        setReturnDate(date);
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
            setError("Please select a departure date.");
            return;
        }

        if (tripType === "round-trip" && !returnDate) {
            setError("Please select a return date.");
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
                        <label>Departure Date</label>

                        <input
                            type="text"
                            placeholder="Select departure date"
                            value={formatDisplayDate(departureDate)}
                            onClick={() => setShowCalendar(
                                showCalendar === "departure" ? "" : "departure"
                            )}
                            readOnly
                        />

                        {showCalendar === "departure" && (
                            <Calendar
                                value={departureDate}
                                onDateSelect={handleDepartureSelect}
                            />
                        )}

                    </div>

                    {tripType === "round-trip" && (

                        <div className="home-search-field">
                            <label>Return Date</label>

                            <input
                                type="text"
                                placeholder={
                                    departureDate
                                        ? "Select return date"
                                        : "Select departure first"
                                }
                                value={formatDisplayDate(returnDate)}
                                onClick={() => setShowCalendar(
                                    showCalendar === "return" ? "" : "return"
                                )}
                                disabled={!departureDate}
                                readOnly
                            />

                            {departureDate && showCalendar === "return" && (
                                <Calendar
                                    value={returnDate}
                                    minDate={departureDate}
                                    onDateSelect={handleReturnSelect}
                                />
                            )}

                            {returnDate && (
                                <button
                                    type="button"
                                    className="clear-return-date"
                                    onClick={() => {
                                        setReturnDate("");
                                        setShowCalendar("");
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
                            onChange={event => setAdults(Number(event.target.value))}
                            required
                        />
                    </div>

                    <div className="home-search-field">
                        <label>Children</label>

                        <input
                            type="number"
                            min="0"
                            value={children}
                            onChange={event => setChildren(Number(event.target.value))}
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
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
    const [departureError, setDepartureError] = useState("");
    const [returnError, setReturnError] = useState("");
    const [showCalendar, setShowCalendar] = useState("");

    const totalPassengers = adults + children;

    function handleTripTypeChange(type) {
        setTripType(type);
        setShowCalendar("");
        setError("");

        if (type === "one-way") {
            setReturnDate("");
            setReturnInput("");
            setReturnError("");
        }
    }

    function formatDisplayDate(date) {
        if (!date) {
            return "";
        }

        return date.split("-").reverse().join("/");
    }

    function handleDateKeyDown(event) {
        const allowedKeys = [
            "Backspace",
            "Delete",
            "ArrowLeft",
            "ArrowRight",
            "Tab",
            "Home",
            "End",
            "Enter"
        ];

        if (event.ctrlKey || event.metaKey) {
            return;
        }

        if (
            !/^[0-9]$/.test(event.key) &&
            !allowedKeys.includes(event.key)
        ) {
            event.preventDefault();
        }
    }

    function formatDateInput(value, previousValue) {
        const digits = value.replace(/\D/g, "").slice(0, 8);
        const previousDigits = previousValue.replace(/\D/g, "");

        if (!digits) {
            return "";
        }

        if (
            digits === previousDigits &&
            value.length >= previousValue.length
        ) {
            return previousValue;
        }

        const isDeleting = value.length < previousValue.length;

        let formatted = digits.slice(0, 2);

        if (
            digits.length > 2 ||
            (digits.length === 2 && !isDeleting)
        ) {
            formatted += "/";
        }

        if (digits.length > 2) {
            formatted += digits.slice(2, 4);
        }

        if (
            digits.length > 4 ||
            (digits.length === 4 && !isDeleting)
        ) {
            formatted += "/";
        }

        if (digits.length > 4) {
            formatted += digits.slice(4, 8);
        }

        return formatted;
    }

    function validateDate(value) {
        if (!value) {
            return "Please enter a date.";
        }

        if (value.length < 10) {
            return "Please enter the complete date.";
        }

        const pattern = /^\d{2}\/\d{2}\/\d{4}$/;

        if (!pattern.test(value)) {
            return "Please use DD/MM/YYYY format.";
        }

        const [day, month, year] = value.split("/").map(Number);

        const date = new Date(year, month - 1, day);

        if (
            date.getDate() !== day ||
            date.getMonth() !== month - 1 ||
            date.getFullYear() !== year
        ) {
            return "This date does not exist.";
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (date < today) {
            return "Past dates are not allowed.";
        }

        return "";
    }

    function parseDate(value) {
        if (validateDate(value)) {
            return "";
        }

        return value.split("/").reverse().join("-");
    }

    function handleDepartureInput(value) {
        const formattedValue = formatDateInput(
            value,
            departureInput
        );

        if (formattedValue === departureInput) {
            return;
        }

        setDepartureInput(formattedValue);
        setShowCalendar("");
        setError("");

        const validationError = validateDate(formattedValue);

        setDepartureError(
            formattedValue.length === 10 ? validationError : ""
        );

        const date = parseDate(formattedValue);

        setDepartureDate(date);

        if (!date || (returnDate && returnDate < date)) {
            setReturnDate("");
            setReturnInput("");
            setReturnError("");
        }
    }

    function handleReturnInput(value) {
        const formattedValue = formatDateInput(
            value,
            returnInput
        );

        if (formattedValue === returnInput) {
            return;
        }

        setReturnInput(formattedValue);
        setShowCalendar("");
        setError("");

        const validationError = validateDate(formattedValue);

        if (validationError) {
            setReturnDate("");

            setReturnError(
                formattedValue.length === 10 ? validationError : ""
            );

            return;
        }

        const date = parseDate(formattedValue);

        if (date < departureDate) {
            setReturnDate("");
            setReturnError(
                "Return date cannot be before departure date."
            );
            return;
        }

        setReturnDate(date);
        setReturnError("");
    }

    function handleDepartureSelect(date) {
        setDepartureDate(date);
        setDepartureInput(formatDisplayDate(date));
        setDepartureError("");

        if (returnDate && returnDate < date) {
            setReturnDate("");
            setReturnInput("");
            setReturnError("");
        }

        setShowCalendar("");
        setError("");
    }

    function handleReturnSelect(date) {
        setReturnDate(date);
        setReturnInput(formatDisplayDate(date));
        setReturnError("");
        setShowCalendar("");
        setError("");
    }

    function increaseAdults() {
        setAdults(previous => previous + 1);
    }

    function decreaseAdults() {
        setAdults(previous => Math.max(1, previous - 1));
    }

    function increaseChildren() {
        setChildren(previous => previous + 1);
    }

    function decreaseChildren() {
        setChildren(previous => Math.max(0, previous - 1));
    }

    function handleTracking() {
        navigate("/tracking");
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

        if (!departureInput) {
            setDepartureError("Please enter a departure date.");
            return;
        }

        const departureValidation = validateDate(departureInput);

        if (departureValidation) {
            setDepartureError(departureValidation);
            return;
        }

        if (tripType === "round-trip") {

            if (!returnInput) {
                setReturnError("Please enter a return date.");
                return;
            }

            const returnValidation = validateDate(returnInput);

            if (returnValidation) {
                setReturnError(returnValidation);
                return;
            }

            const parsedReturnDate = parseDate(returnInput);

            if (parsedReturnDate < departureDate) {
                setReturnError(
                    "Return date cannot be before departure date."
                );
                return;
            }
        }

        setDepartureError("");
        setReturnError("");

        navigate("/search-results", {
            state: {
                from: from.trim().toUpperCase(),
                to: to.trim().toUpperCase(),
                departureDate,
                returnDate: tripType === "round-trip"
                    ? parseDate(returnInput)
                    : "",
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
                                inputMode="numeric"
                                placeholder="DD/MM/YYYY"
                                value={departureInput}
                                onKeyDown={handleDateKeyDown}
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

                        {departureError && (
                            <p className="date-input-error">
                                {departureError}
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
                                    inputMode="numeric"
                                    placeholder={
                                        departureDate
                                            ? "DD/MM/YYYY"
                                            : "Select departure first"
                                    }
                                    value={returnInput}
                                    disabled={!departureDate}
                                    onKeyDown={handleDateKeyDown}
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

                            {returnError && (
                                <p className="date-input-error">
                                    {returnError}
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
                                        setReturnError("");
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

                        <label id="adults-label">Adults</label>

                        <div
                            className="passenger-counter"
                            role="group"
                            aria-labelledby="adults-label"
                        >

                            <button
                                type="button"
                                className="passenger-counter-button"
                                onClick={decreaseAdults}
                                disabled={adults <= 1}
                                aria-label="Decrease adults"
                            >
                                −
                            </button>

                            <span
                                className="passenger-count"
                                aria-live="polite"
                            >
                                {adults}
                            </span>

                            <button
                                type="button"
                                className="passenger-counter-button"
                                onClick={increaseAdults}
                                aria-label="Increase adults"
                            >
                                +
                            </button>

                        </div>

                    </div>

                    <div className="home-search-field">

                        <label id="children-label">Children</label>

                        <div
                            className="passenger-counter"
                            role="group"
                            aria-labelledby="children-label"
                        >

                            <button
                                type="button"
                                className="passenger-counter-button"
                                onClick={decreaseChildren}
                                disabled={children <= 0}
                                aria-label="Decrease children"
                            >
                                −
                            </button>

                            <span
                                className="passenger-count"
                                aria-live="polite"
                            >
                                {children}
                            </span>

                            <button
                                type="button"
                                className="passenger-counter-button"
                                onClick={increaseChildren}
                                aria-label="Increase children"
                            >
                                +
                            </button>

                        </div>

                    </div>

                </div>

                <div className="passenger-total" aria-live="polite">
                    <span>Total passengers</span>
                    <strong>{totalPassengers}</strong>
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

                <button
                    type="button"
                    className="home-tracking-button"
                    onClick={handleTracking}
                >
                    ✈ Airplane Tracking
                </button>

            </form>

        </main>
    );
}

export default HomePage;
import { useState } from "react";

function SearchForm({ searchData,onSearch,onClear }) {

  const [formData, setFormData] = useState({
    ...searchData
  });
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  function changePassengers(type, amount) {
    setFormData((previous) => ({
      ...previous,
      [type]: Math.max(
        type === "adults" ? 1 : 0,
        Number(previous[type]) + amount
      )
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const from = formData.from.trim();
    const to = formData.to.trim();

    if (!from || !to || !formData.departureDate) {
      setError("Please fill in all required fields.");
      return;
    }
    if (from.toLowerCase() === to.toLowerCase()) {
      setError("Departure and destination must be different.");
      return;
    }
    if (
      !Number.isInteger(formData.adults) ||
      !Number.isInteger(formData.children) ||
      formData.adults < 1 ||
      formData.children < 0
    ) {
      setError("Please enter a valid number of passengers.");
      return;
    }
    setError("");

    onSearch({
    ...formData,
    from: formData.from.trim(),
    to: formData.to.trim()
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

  onClear();
}

  return (
    <form
      className="search-edit-form"
      onSubmit={handleSubmit}
    >
      <div className="search-form-fields">

        <div className="search-form-field">
          <label htmlFor="from">From</label>
          <input
            id="from"
            name="from"
            type="text"
            placeholder="Departure city"
            value={formData.from}
            onChange={handleChange}
            required
          />
        </div>

        <div className="search-form-field">
          <label htmlFor="to">Destination</label>
          <input
            id="to"
            name="to"
            type="text"
            placeholder="Destination city"
            value={formData.to}
            onChange={handleChange}
            required
          />
        </div>

        <div className="search-form-field">
          <label htmlFor="departureDate">Leaving Date</label>
          <input
            id="departureDate"
            name="departureDate"
            type="date"
            value={formData.departureDate}
            onChange={handleChange}
            required
          />
        </div>

        <div className="search-form-field">
          <label htmlFor="returnDate">Returning Date</label>
          <input
            id="returnDate"
            name="returnDate"
            type="date"
            min={formData.departureDate}
            value={formData.returnDate}
            onChange={handleChange}
          />
        </div>

        <div className="search-form-field">
          <label>Adults</label>

          <div className="search-passenger-counter">
            <button
              type="button"
              disabled={formData.adults <= 1}
              onClick={() => changePassengers("adults", -1)}
            >
              −
            </button>

            <span>{formData.adults}</span>

            <button
              type="button"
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
              disabled={formData.children <= 0}
              onClick={() => changePassengers("children", -1)}
            >
              −
            </button>

            <span>{formData.children}</span>

            <button
              type="button"
              onClick={() => changePassengers("children", 1)}
            >
              +
            </button>
          </div>
        </div>
      </div>
      {error && (
        <p role="alert" style={{ color: "#C62828" }}>
          {error}
        </p>
      )}
      <div className="search-form-actions">
        <button
          type="submit"
          className="search-submit-button"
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

import { useEffect, useId, useState } from "react";

export function AirportAutocomplete({
  label,
  name,
  value,
  airports = [],
  onChange,
  disabled = false,
  resetKey = 0
}) {
  const inputId = useId();

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const selectedAirport = airports.find(
    (airport) => airport.code === value
  );

  useEffect(() => {
    if (selectedAirport) {
      setQuery(`${selectedAirport.city} — ${selectedAirport.code}`);
    }
  }, [value, airports]);

  useEffect(() => {
    setQuery("");
    setIsOpen(false);
    setActiveIndex(-1);
  }, [resetKey]);

  const filteredAirports = airports.filter((airport) => {
    const searchText = query.trim().toLowerCase();

    return (
      airport.city.toLowerCase().includes(searchText) ||
      airport.code.toLowerCase().includes(searchText) ||
      airport.country.toLowerCase().includes(searchText)
    );
  }).slice(0, 8);

  function handleInputChange(event) {
    const newValue = event.target.value;

    setQuery(newValue);
    setIsOpen(true);
    setActiveIndex(-1);

    onChange("");
  }

  function handleSelectAirport(airport) {
    setQuery(`${airport.city} — ${airport.code}`);
    onChange(airport.code);
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsOpen(true);

      setActiveIndex((previous) =>
        Math.min(previous + 1, filteredAirports.length - 1)
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveIndex((previous) =>
        Math.max(previous - 1, 0)
      );
    }

    if (event.key === "Enter" && isOpen) {
      event.preventDefault();

      if (activeIndex >= 0 && filteredAirports[activeIndex]) {
        handleSelectAirport(filteredAirports[activeIndex]);
      } else if (filteredAirports.length === 1) {
        handleSelectAirport(filteredAirports[0]);
      }
    }

    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  return (
    <div className="search-form-field airport-autocomplete">
      <label htmlFor={inputId}>{label}</label>

      <input
        id={inputId}
        name={name}
        type="text"
        role="combobox"
        placeholder="Enter city, airport code or country"
        value={query}
        onChange={handleInputChange}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        aria-expanded={isOpen}
        aria-controls={`${inputId}-listbox`}
        aria-autocomplete="list"
        aria-activedescendant={
          activeIndex >= 0
            ? `${inputId}-option-${activeIndex}`
            : undefined
        }
        disabled={disabled}
      />

      {isOpen && query.trim() && (
        <div
          id={`${inputId}-listbox`}
          className="airport-suggestions"
          role="listbox"
        >
          {filteredAirports.length > 0 ? (
            filteredAirports.map((airport, index) => (
              <button
                key={airport.id}
                id={`${inputId}-option-${index}`}
                type="button"
                role="option"
                aria-selected={value === airport.code}
                className={`airport-suggestion ${
                  activeIndex === index ? "active" : ""
                }`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => handleSelectAirport(airport)}
              >
                <span className="airport-suggestion-city">
                  {airport.city}
                </span>

                <span className="airport-suggestion-details">
                  {airport.code} · {airport.country}
                </span>
              </button>
            ))
          ) : (
            <p className="airport-no-results">
              No airports found.
            </p>
          )}
        </div>
      )}

      {selectedAirport && !isOpen && (
        <p className="airport-selected-message">
          Selected: {selectedAirport.city} ({selectedAirport.code})
        </p>
      )}
    </div>
  );
}
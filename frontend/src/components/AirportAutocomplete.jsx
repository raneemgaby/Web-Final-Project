import { useEffect, useId, useRef, useState } from "react";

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
   // References the HTML container for outside-click detection.
  const containerRef = useRef(null);
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  // activeIndex stores the position of the highlighted airport
  const [activeIndex, setActiveIndex] = useState(-1);

  const selectedAirport = airports.find(
    (airport) => airport.code === value
  );

  useEffect(() => {
    setQuery("");
    setIsOpen(false);
    setActiveIndex(-1);
  }, [resetKey]);
  // Find the airport matching the selected code.
  useEffect(() => {
    if (selectedAirport) {
      setQuery(`${selectedAirport.city} — ${selectedAirport.code}`);
    }
  }, [selectedAirport, resetKey]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);
  const searchText = selectedAirport
    ? ""
    : query.trim().toLowerCase();
  const filteredAirports = airports.filter((airport) => {
    return (
      airport.city.toLowerCase().includes(searchText) ||
      airport.code.toLowerCase().includes(searchText) ||
      airport.country.toLowerCase().includes(searchText)
    );
  });

  function handleInputChange(event) {
    setQuery(event.target.value);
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
      setIsOpen(true);

      setActiveIndex((previous) =>
        filteredAirports.length > 0
          ? Math.max(previous - 1, 0)
          : -1
      );
    }

    if (event.key === "Enter" && isOpen) {
      event.preventDefault();

      if (filteredAirports[activeIndex]) {
        handleSelectAirport(filteredAirports[activeIndex]);
      } else if (filteredAirports.length === 1) {
        handleSelectAirport(filteredAirports[0]);
      }
    }

    if (event.key === "Escape" || event.key === "Tab") {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }
  // Keep the highlighted airport visible during keyboard navigation.
  useEffect(() => {
    if (isOpen && activeIndex >= 0) {
      document
        .getElementById(`${inputId}-option-${activeIndex}`)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, isOpen, inputId]);

  return (
    <div
      ref={containerRef}
      className="search-form-field airport-autocomplete"
    >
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
        onClick={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        aria-expanded={isOpen}
        aria-controls={
          isOpen ? `${inputId}-listbox` : undefined
        }
        aria-autocomplete="list"
        aria-activedescendant={
          isOpen && filteredAirports[activeIndex]
            ? `${inputId}-option-${activeIndex}`
            : undefined
        }
        disabled={disabled}
      />

      {isOpen && (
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
                tabIndex={-1}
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
              {airports.length === 0
                ? "Airports are currently unavailable."
                : "No airports found."}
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
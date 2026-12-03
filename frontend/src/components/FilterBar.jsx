function FilterBar({ selectedFilter, onFilterChange,selectedStops,onStopsChange }) {
  const filters = [
    "All",
    "Economy",
    "Comfort",
    "VIP"
  ];
  const stopFilters = [
  "All",
  "Non-stop",
  "With stops"
  ];

  return (
    <div className="filter-bar">

      <span className="filter-title">
        Ticket Class:
      </span>

      <div className="filter-options">

        {filters.map((filter) => (
          <button
            key={filter}
            className={
              selectedFilter === filter
                ? "filter-button active"
                : "filter-button"
            }
            onClick={() => onFilterChange(filter)}
          >
            {filter}
          </button>
        ))}

      </div>
      <span className="filter-title">
        Stops:
      </span>

        <div className="filter-options">

        {stopFilters.map((stop) => (
            <button
            key={stop}
            type="button"
            className={
                selectedStops === stop
                ? "filter-button active"
                : "filter-button"
            }
            onClick={() => onStopsChange(stop)}
            >
            {stop}
            </button>
        ))}

        </div>

    </div>
  );
}

export default FilterBar;

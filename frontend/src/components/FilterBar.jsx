function FilterBar({ selectedFilter, onFilterChange }) {
  const filters = [
    "All",
    "Economy",
    "Comfort",
    "VIP"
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

    </div>
  );
}

export default FilterBar;

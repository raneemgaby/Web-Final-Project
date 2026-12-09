function SortSelector({ selectedSort, onSortChange }) {
  const sortOptions = [
    "Cheapest",
    "Fastest",
    "Earliest"
  ];
  return (
    <div className="sort-selector">
      <span className="sort-title">
        Sort by:
      </span>

      <div className="sort-options">

        {sortOptions.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={selectedSort === option}
            className={
              selectedSort === option
                ? "sort-button active"
                : "sort-button"
            }
            onClick={() => onSortChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
export default SortSelector;
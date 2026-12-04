import { useState } from "react";
import { useLocation } from "react-router-dom";
import FlightCard from "../components/FlightCard";
import SearchForm from "../components/SearchForm";
import flights from "../data/flights";
import SearchSummary from "../components/SearchSummary";
import FilterBar from "../components/FilterBar";
import SortSelector from "../components/SortSelector";
import CurrencySelector from "../components/CurrencySelector";

function SearchResults() {
  const location = useLocation();
  const emptySearch = {
  from: "",
  to: "",
  departureDate: "",
  returnDate: "",
  adults: 1,
  children: 0
};
const initialSearch = {
  ...emptySearch,
  ...location.state
};
const hasInitialSearch = Boolean(
  initialSearch.from &&
  initialSearch.to &&
  initialSearch.departureDate
);

const [searchData, setSearchData] = useState(initialSearch);
const [isEditing, setIsEditing] = useState(!hasInitialSearch);
const [hasSearched, setHasSearched] = useState(hasInitialSearch);
const [selectedFilter, setSelectedFilter] = useState("All");
const [selectedStops, setSelectedStops] = useState("All");
const [selectedSort, setSelectedSort] = useState("Cheapest");
const [selectedCurrency, setSelectedCurrency] = useState("USD");
const exchangeRates = {
  USD: 1,
  TL: 40,
  EURO: 0.92
};
const passengerCount =
    Number(searchData.adults) +
    Number(searchData.children);

function handleResetFilters() {
  setSelectedFilter("All");
  setSelectedStops("All");
  setSelectedSort("Cheapest");
}    
function handleSearch(data) {
  setSearchData(data);
  setIsEditing(false);
  setHasSearched(true);
  handleResetFilters();
}
function handleClearSearch() {
  setSearchData({ ...emptySearch });
  setHasSearched(false);
  setIsEditing(true);
  setSelectedFilter("All");
  setSelectedStops("All");
  setSelectedSort("Cheapest");
}
const filteredFlights = flights.filter((flight) => {

  const from = searchData.from.trim().toLowerCase();
  const to = searchData.to.trim().toLowerCase();

  const matchesFrom =
    !from ||
    flight.departure.city.toLowerCase() === from ||
    flight.departure.airport.toLowerCase() === from;

  const matchesTo =
    !to ||
    flight.arrival.city.toLowerCase() === to ||
    flight.arrival.airport.toLowerCase() === to;


  const matchesStops =
    selectedStops === "All" ||
    (selectedStops === "Non-stop" && flight.stops === 0) ||
    (selectedStops === "With stops" && flight.stops > 0); 
    
  const matchesClass =
  selectedFilter === "All"
    ? Object.values(flight.classes).some(
        (ticket) => ticket.seats >= passengerCount
      )
    : flight.classes[selectedFilter.toLowerCase()]?.seats
        >= passengerCount;
         
  return matchesFrom && matchesTo && matchesStops && matchesClass;
});
  const sortedFlights = [...filteredFlights].sort((a, b) => {

    if (selectedSort === "Cheapest") {

      const priceA =
        selectedFilter === "All"
          ? Math.min(
              ...Object.values(a.classes).filter((c) => c.seats >= passengerCount).map((c) => c.price)
            )
          : a.classes[selectedFilter.toLowerCase()].price;

      const priceB =
        selectedFilter === "All"
          ? Math.min(
             ...Object.values(b.classes).filter((c) => c.seats >= passengerCount).map((c) => c.price)
            )
          : b.classes[selectedFilter.toLowerCase()].price;

      return priceA - priceB;
    }
    if (selectedSort === "Fastest") {
      return a.duration - b.duration;
    }

    if (selectedSort === "Earliest") {
      return a.departure.time.localeCompare(b.departure.time);
    }
    return 0;
  });


  return (
    <div className="search-page">
      <div className="search-container">
        <h1>Available Flights</h1>
        {isEditing ? (
        <SearchForm 
          searchData={searchData} 
          onSearch={handleSearch}
          onClear={handleClearSearch}
        />
        ) : (
          <div className="search-summary-section">

            <SearchSummary
              from={searchData.from}
              to={searchData.to}
              departureDate={searchData.departureDate}
              returnDate={searchData.returnDate}
              adults={searchData.adults}
              children={searchData.children}
            />
            <div className="search-summary-actions">

              <button
                type="button"
                className="search-edit-button"
                onClick={() => setIsEditing(true)}
              >
                Edit Search
              </button>
              <button
                type="button"
                className="search-clear-button"
                onClick={handleClearSearch}
              >
                Clear All
              </button>

            </div>

          </div>

        )}
         {hasSearched ? (

          <>
            <div className="filter-panel">
              <FilterBar
                selectedFilter={selectedFilter}
                onFilterChange={setSelectedFilter}
                selectedStops={selectedStops}
                onStopsChange={setSelectedStops}
              />
              <SortSelector
                selectedSort={selectedSort}
                onSortChange={setSelectedSort}
              />
              <CurrencySelector
                selectedCurrency={selectedCurrency}
                onCurrencyChange={setSelectedCurrency}
              />
              <button type="button" className="reset-filters-button" onClick={handleResetFilters}>
                Reset Filters
              </button>
            </div>
            <div className="results-heading">
              <h2>Search Results</h2>
              <span aria-live="polite">{sortedFlights.length}{" "}{sortedFlights.length === 1 ? "flight found" : "flights found"}</span>
            </div>

         <div className="flight-list">
          {sortedFlights.length > 0 ? (

            sortedFlights.map((flight) => (

              <FlightCard
                key={flight.id}
                flight={flight}
                displayFilter={selectedFilter}
                currency={selectedCurrency}
                exchangeRate={exchangeRates[selectedCurrency]}
                passengerCount={passengerCount}
              />
            ))
          ) : (

            <div className="no-flights">
              <h3>No flights found</h3>
              <p>Try another departure or destination.</p>
            </div>
          )}

        </div>
      </>  
       ) : (

          <div className="search-empty-state">
            <h2>Find your next flight</h2>
            <p>
              Enter your travel details to find available flights.
            </p>
          </div>

        )}
      </div>

    </div>
  );
}

export default SearchResults;
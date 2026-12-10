import { useState,useEffect } from "react";
import { useLocation } from "react-router-dom";
import FlightCard from "../components/FlightCard";
import SearchForm from "../components/SearchForm";
import { getFlights } from "../services/flightApi";
import SearchSummary from "../components/SearchSummary";
import FilterBar from "../components/FilterBar";
import SortSelector from "../components/SortSelector";
import CurrencySelector from "../components/CurrencySelector";
import {
  exchangeRates,
  getPassengerCount,
  filterFlights,
  sortFlights
} from "../utils/flightUtils";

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
const [flights, setFlights] = useState([]);
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState("");
const [selectedFilter, setSelectedFilter] = useState("All");
const [selectedStops, setSelectedStops] = useState("All");
const [selectedSort, setSelectedSort] = useState("Cheapest");
const [selectedCurrency, setSelectedCurrency] = useState("USD");

const passengerCount = getPassengerCount(searchData);
useEffect(() => {
    if (!hasSearched) {
      return;
    }

    let ignore = false;

    async function loadFlights() {
      setIsLoading(true);
      setError("");
      setFlights([]);

      try {
        const data = await getFlights(searchData);

        if (!ignore) {
          setFlights(data);
        }

      } catch (error) {
        if (!ignore) {
          setError(error.message);
        }

      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadFlights();

    return () => {
      ignore = true;
    };

  }, [searchData, hasSearched]);

function handleResetFilters() {
  setSelectedFilter("All");
  setSelectedStops("All");
  setSelectedSort("Cheapest");
}    
function handleSearch(data) {
  setSearchData({...data});
  setIsEditing(false);
  setHasSearched(true);
  handleResetFilters();
}
function handleClearSearch() {
  setSearchData({ ...emptySearch });
  setHasSearched(false);
  setIsEditing(true);
  setFlights([]);
  setError("");
  setIsLoading(false);
  handleResetFilters();
}
const filteredFlights = filterFlights(
  flights,
  searchData,
  selectedFilter,
  selectedStops
);
const sortedFlights =sortFlights(
  filteredFlights,
  selectedSort,
  selectedFilter,
  passengerCount
);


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
              {!isLoading && !error && (
                <span aria-live="polite">
                  {sortedFlights.length}{" "}
                  {sortedFlights.length === 1
                    ? "flight found"
                    : "flights found"}
                </span>
              )}
            </div>

         <div className="flight-list">
           {isLoading ? (
                <div className="loading-flights" role="status">
                  <h3>Searching for flights...</h3>
                  <p>Please wait.</p>
                </div>

              ) : error ? (
                <div className="flight-error" role="alert">
                  <h3>Unable to load flights</h3>
                  <p>{error}</p>
                </div>

              ) : sortedFlights.length > 0 ? (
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
              <p>Try another route, passenger count or filters</p>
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
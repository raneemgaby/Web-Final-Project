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

// useLocation info from another page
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
// комби
const initialSearch = {
  ...emptySearch,
  ...location.state,
  returnDate: ""
};
const hasInitialSearch = Boolean(
  initialSearch.from &&
  initialSearch.to &&
  initialSearch.departureDate
);

const [searchData, setSearchData] = useState(initialSearch);
// isEditing-search form displayed,hasSearched flight results section displayed
const [isEditing, setIsEditing] = useState(!hasInitialSearch);
const [hasSearched, setHasSearched] = useState(hasInitialSearch);
const [flights, setFlights] = useState([]);
const [returnFlights, setReturnFlights] = useState([]);
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState("");
const [selectedFilter, setSelectedFilter] = useState("All");
const [selectedStops, setSelectedStops] = useState("All");
const [selectedSort, setSelectedSort] = useState("Cheapest");
const [selectedCurrency, setSelectedCurrency] = useState("USD");

const passengerCount = getPassengerCount(searchData);
const isRoundTrip = Boolean(searchData.returnDate);
// search flights in both direction to->from,from->to,returnDate->departureDate
const returnSearchData = {
  ...searchData,
  from: searchData.to,
  to: searchData.from,
  departureDate: searchData.returnDate,
  returnDate: ""
};
// fetches the flight when a valid search is submitted
useEffect(() => {
    if (!hasSearched) {
      return;
    }
    // prevents outdated responses from updating the state
    let ignore = false;
    // обнулить прошлое
    async function loadFlights() {
      setIsLoading(true);
      setError("");
      setFlights([]);
      setReturnFlights([]);

       try {
        // send request
        const outboundRequest = getFlights(searchData);

        const returnRequest = searchData.returnDate
          ? getFlights({
              ...searchData,
              from: searchData.to,
              to: searchData.from,
              departureDate: searchData.returnDate,
              returnDate: ""
            })
          : Promise.resolve([]); //пустой массив 

         const [outboundData, returnData] = await Promise.all([
          outboundRequest,
          returnRequest
        ]);
        // update results
        if (!ignore) {
          setFlights(outboundData);
          setReturnFlights(returnData);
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
  setSearchData({
    ...data,
    returnDate: ""
  });
  setIsEditing(false);
  setHasSearched(true);
  handleResetFilters();
}
function handleClearSearch() {
  setSearchData({ ...emptySearch });
  setHasSearched(false);
  setIsEditing(true);
  setFlights([]);
  setReturnFlights([]);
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
const filteredReturnFlights = filterFlights(
  returnFlights,
  returnSearchData,
  selectedFilter,
  selectedStops
);
const sortedReturnFlights = sortFlights(
  filteredReturnFlights,
  selectedSort,
  selectedFilter,
  passengerCount
);
function renderFlightList(flightList, emptyMessage) {
    if (flightList.length === 0) {
      return (
        <div className="no-flights">
          <h3>{emptyMessage}</h3>
          <p>Try another date, route or filters.</p>
        </div>
      );
    }

    return flightList.map((flight) => (
      <FlightCard
        key={flight.id}
        flight={flight}
        displayFilter={selectedFilter}
        currency={selectedCurrency}
        exchangeRate={exchangeRates[selectedCurrency]}
        passengerCount={passengerCount}
        adults={searchData.adults}
        children={searchData.children}
      />
    ));
  }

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
            ) : (
              <>
            <div className="results-heading">
                  <h2>
                    {isRoundTrip
                      ? "Outbound Flights"
                      : "Search Results"}
                  </h2>

                  <span aria-live="polite">
                    {sortedFlights.length}{" "}
                    {sortedFlights.length === 1
                      ? "flight found"
                      : "flights found"}
                  </span>
                </div>

                <div className="flight-list">
                  {renderFlightList(
                    sortedFlights,
                    "No outbound flights found"
                  )}
                </div>

                {isRoundTrip && (
                  <section className="return-flights-section">
                    <div className="results-heading">
                      <h2>Return Flights</h2>

                      <span aria-live="polite">
                        {sortedReturnFlights.length}{" "}
                        {sortedReturnFlights.length === 1
                          ? "flight found"
                          : "flights found"}
                      </span>
                    </div>

                    <div className="flight-list">
                      {renderFlightList(
                        sortedReturnFlights,
                        "No return flights found"
                      )}
                    </div>
                  </section>
                )}
              </>
            )}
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
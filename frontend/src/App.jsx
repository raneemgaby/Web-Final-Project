import {BrowserRouter,Routes,Route,Navigate} from "react-router-dom";
import SearchResults from "./pages/SearchResults";
import MyTrips from "./pages/MyTrips";
import "./styles/global.css";
import "./styles/search.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/results" replace />}
        />
        <Route
          path="/results"
          element={<SearchResults />}
        />
        <Route
          path="/trips"
          element={<MyTrips />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
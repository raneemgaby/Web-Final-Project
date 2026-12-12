import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation
} from "react-router-dom";
import WelcomePage from "./pages/WelcomePage";
import HomePage from "./pages/HomePage";
import SearchResults from "./pages/SearchResults";
import FlightDetails from "./pages/FlightDetails";
import AccountPage from "./pages/AccountPage";
import TrackingPage from "./pages/TrackingPage";
import MyTrips from "./pages/MyTrips";
import DigitalTicket from "./pages/DigitalTicket";
import Navbar from "./components/Navbar";

import { LoginPage } from "./pages/LoginPage";
import { CreateAccountPage } from "./pages/CreateAccountPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { PassengerInfoPage } from "./pages/PassengerInfoPage";
import { PaymentPage } from "./pages/paymentPage";
import { BookingConfirmation } from "./pages/BookingConfirmation";

import {
  getCurrentAccount,
  logoutAccount
} from "./services/authApi";

import "./styles/global.css";
import "./styles/search.css";

function createPassengers(count) {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    title: "",
    Gender: "",
    FirstName: "",
    lastName: "",
    DateOfBirth: "",
    Nationality: "",
    passportNumber: "",
    PassengerExpireDate: "",
    email: "",
    phone: ""
  }));
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();

  const [signedInUser, setSignedInUser] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [registrationMessage, setRegistrationMessage] = useState("");
  const [booking, setBooking] = useState(null);
  const [passengers, setPassengers] = useState([]);
  const [completedPayment, setCompletedPayment] = useState(null);
  useEffect(() => {
    const resetPages = [
      "/",
      "/results",
      "/search-results",
      "/account",
      "/tracking",
      "/trips"
    ];

  if (resetPages.includes(location.pathname)) {
    setBooking(null);
    setPassengers([]);
    setCompletedPayment(null);
  }
}, [location.pathname]);

  useEffect(() => {
    let ignore = false;

    async function checkSession() {
      try {
        const response = await getCurrentAccount();

        if (!ignore && response.ok) {
          setSignedInUser(response.data.account);
        }
      } catch (error) {
        console.error("Session check failed:", error);
      } finally {
        if (!ignore) {
          setIsCheckingSession(false);
        }
      }
    }

    checkSession();

    return () => {
      ignore = true;
    };
  }, []);

  function handleLoginSuccess(account) {
    setSignedInUser(account);
    setRegistrationMessage("");

    navigate(booking ? "/passenger-info" : "/");
  }

  function handleRegistrationSuccess(account) {
    setRegistrationMessage(
      `Account created successfully. Your Passenger ID is ${account.passengerId}.`
    );

    navigate("/login");
  }

  async function handleContinueAsGuest() {
    const response = await logoutAccount();

    if (!response.ok) {
      throw new Error("Unable to end session.");
    }

    setSignedInUser(null);

    navigate(booking ? "/passenger-info" : "/");
  }

  function handleStartBooking(newBooking, passengerCount) {
  setBooking(newBooking);
  setPassengers(createPassengers(passengerCount));
  setCompletedPayment(null);

  navigate("/passenger-info");
}

  function handlePassengerContinue(validatedPassengers) {
    setPassengers(validatedPassengers);
    navigate("/payment");
  }

  function handlePaymentBack() {
    if (!completedPayment) {
      navigate("/passenger-info");
    }
  }

  function handlePaymentSuccess(result) {
    setCompletedPayment(result);

    if (result.updatedCoinBalance != null) {
      setSignedInUser(previous =>
        previous
          ? {
              ...previous,
              coinBalance: result.updatedCoinBalance
            }
          : null
      );
    }
  }

  function handleConfirmationContinue() {
    if (completedPayment?.status === "success") {
      navigate("/booking-confirmation");
    }
  }

  const navbarPages = [
    "/",
    "/results",
    "/search-results",
    "/account",
    "/tracking",
    "/trips",
    "/flight-details"
  ];

  if (isCheckingSession) {
    return <p>Loading Cloud Airlines...</p>;
  }

  return (
    <>
      {navbarPages.includes(location.pathname) && (
        <Navbar signedInUser={signedInUser} />
      )}

      <Routes>
        <Route
          path="/"
          element={
            <>
              <HomePage />
              <WelcomePage />
            </>
          }
        />

        <Route
          path="/results"
          element={<SearchResults />}
        />

        <Route
          path="/search-results"
          element={<SearchResults />}
        />

        <Route
          path="/flight-details"
          element={
            <FlightDetails
              onContinue={handleStartBooking}
              signedInUser={signedInUser}
            />
          }
        />

        <Route
          path="/login"
          element={
            <LoginPage
              onCreateAccount={() => navigate("/create-account")}
              onForgotPassword={() => navigate("/forgot-password")}
              onLoginSuccess={handleLoginSuccess}
              onContinueAsGuest={handleContinueAsGuest}
              registrationMessage={registrationMessage}
            />
          }
        />

        <Route
          path="/create-account"
          element={
            <CreateAccountPage
              onSignIn={() => navigate("/login")}
              onRegistrationSuccess={handleRegistrationSuccess}
            />
          }
        />

        <Route
          path="/forgot-password"
          element={
            <ForgotPasswordPage
              onSignIn={() => navigate("/login")}
            />
          }
        />

        <Route
          path="/passenger-info"
          element={
            booking ? (
              <PassengerInfoPage
                signedInUser={signedInUser}
                initialPassengers={passengers}
                booking={booking}
                onContinue={handlePassengerContinue}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="/payment"
          element={
            completedPayment?.status === "success" ? (
              <Navigate to="/booking-confirmation" replace />
            ) : booking && passengers.length > 0 ? (
              <PaymentPage
                passengers={passengers}
                signedInUser={signedInUser}
                booking={booking}
                onBack={handlePaymentBack}
                onPaymentSuccess={handlePaymentSuccess}
                onConfirmationContinue={handleConfirmationContinue}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="/booking-confirmation"
          element={
            booking && completedPayment?.status === "success" ? (
              <BookingConfirmation
                passengers={passengers}
                booking={booking}
                paymentResult={completedPayment}
                signedInUser={signedInUser}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="/account"
          element={
            signedInUser ? (
              <AccountPage signedInUser={signedInUser} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/tracking"
          element={<TrackingPage />}
        />

        <Route
          path="/trips"
          element={
            signedInUser ? (
              <MyTrips />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/ticket/:reference"
          element={<DigitalTicket />}
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
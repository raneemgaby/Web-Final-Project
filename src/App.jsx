import { useState } from "react";
import { PassengerInfoPage } from "./pages/PassengerInfoPage.jsx";
import { PaymentPage } from "./pages/paymentPage.jsx";
import { BookingConfirmation } from "./pages/BookingConfirmation.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { CreateAccountPage } from "./pages/CreateAccountPage.jsx";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage.jsx";
import { mockBookingData } from "./data/mockBookingData";
import { logoutAccount } from "./services/authApi.js";

function App() {
    const [currentPage, setCurrentPage] = useState("login");
    const [passengers, setPassengers] = useState([
        {
            id: 1,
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
        }
    ]);

    const [signedInUser, setSignedInUser] = useState(null);
    const [completedPayment, setCompletedPayment] = useState(null);
    const [registrationMessage, setRegistrationMessage] = useState("");

    function handleLoginSuccess(account) {
        setSignedInUser(account);
        setRegistrationMessage("");
        setCurrentPage("passenger-info");
    }

    function handleRegistrationSuccess(account) {
        setRegistrationMessage( `Account created successfully. Your Passenger ID is ${account.passengerId}. Please sign in.` );
        setCurrentPage("login");
    }

    async function handleContinueAsGuest() {
        const response = await logoutAccount();
        if (!response.ok) {
            throw new Error("Unable to continue as guest.");
        }
        setSignedInUser(null);
        setRegistrationMessage("");
        setCurrentPage("passenger-info");
    }

    function handlePassengerContinue(validatedPassengers) {
        setPassengers(validatedPassengers);
        setCurrentPage("payment");
    }

    function handlePaymentBack() {
        setCurrentPage("passenger-info");
    }

    function handlePaymentSuccess(paymentResult) {
        setCompletedPayment(paymentResult);
        if (typeof paymentResult.updatedCoinBalance === "number") {
            setSignedInUser(previous => {
                if (!previous) {
                    return previous;
                }
                return { ...previous, coinBalance: paymentResult.updatedCoinBalance };
            });
        }
    }

    function handleConfirmationContinue() {
        if (completedPayment?.status === "success") {
            setCurrentPage("confirmation");
        }
    }

    return (
        <>
            {currentPage === "passenger-info" && (
                <PassengerInfoPage signedInUser={signedInUser} initialPassengers={passengers} onContinue={handlePassengerContinue} />
            )}
            {currentPage === "payment" && (
                <PaymentPage passengers={passengers} signedInUser={signedInUser} booking={mockBookingData} onBack={handlePaymentBack} onPaymentSuccess={handlePaymentSuccess} onConfirmationContinue={handleConfirmationContinue} />
            )}
            {currentPage === "confirmation" && completedPayment && ( <BookingConfirmation passengers={passengers} booking={mockBookingData} paymentResult={completedPayment} signedInUser={signedInUser} /> )}
            {currentPage === "login" && (
                <LoginPage
                    onCreateAccount={() => { setRegistrationMessage(""); setCurrentPage("create-account"); }}
                    onForgotPassword={() => { setRegistrationMessage(""); setCurrentPage("forgot-password"); }}
                    onLoginSuccess={handleLoginSuccess}
                    onContinueAsGuest={handleContinueAsGuest}
                    registrationMessage={registrationMessage}
                />
            )}
            {currentPage === "forgot-password" && ( <ForgotPasswordPage onSignIn={() => setCurrentPage("login")} /> )}
            {currentPage === "create-account" && ( <CreateAccountPage onSignIn={() => setCurrentPage("login")} onRegistrationSuccess={handleRegistrationSuccess} /> )}
        </>
    );
}

export default App;
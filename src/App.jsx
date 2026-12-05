import { useState,useEffect } from "react";
import { PassengerInfoPage } from "./pages/PassengerInfoPage.jsx";
import { PaymentPage } from "./pages/paymentPage.jsx";
import { mockBookingData } from "./data/mockBookingData";
import { getAccount } from "./services/accountApi.js";
import { BookingConfirmation } from "./pages/BookingConfirmation.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { CreateAccountPage } from "./pages/CreateAccountPage.jsx";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage.jsx";


function App() {
    const [currentPage, setCurrentPage] = useState("login");
    const [passengers, setPassengers]= useState([{id: 1,title: "",Gender: "",FirstName: "",lastName: "",DateOfBirth: "",Nationality: "",passportNumber: "",PassengerExpireDate: "",email: "",phone: ""}]);
    const [signedInUser, setSignedInUser] = useState({
        title: "Ms",
         Gender: "Female",
         FirstName: "Emma",
         lastName: "Wilson",
         DateOfBirth: "20/08/2002",
         Nationality: "British",
         passportNumber: "U87654321",
         PassengerExpireDate: "20/08/2032",
         email: "emma@example.com",
         phone: "+905559876543",
         id: "USER-001",
         coinBalance: 100
    });
    const accountId = signedInUser?.id;
    useEffect(() => {
        if (!accountId) {
            return;
        }
        let cancelled = false;
        async function loadAccount() {
            try {
                const response = await getAccount(accountId);
                if (response.ok && !cancelled) {
                    setSignedInUser(previous => {
                        if (previous?.id !== accountId) {
                            return previous;
                        }
                    return { ...previous, coinBalance:response.data.coinBalance };
                });
            }
            }catch (error) {
                console.error( "Unable to retrieve account balance:", error );
            }
        }
        loadAccount();
        return () => { cancelled = true; };

    }, [accountId]);
    const [completedPayment, setCompletedPayment] = useState(null);

    function handlePassengerContinue(validatedPassengers) {
        setPassengers(validatedPassengers);
        setCurrentPage("payment");
    }

    function handlePaymentBack() {
        setCurrentPage("passenger-info");
    }
    
    function handlePaymentSuccess(paymentResult) {
        setCompletedPayment(paymentResult);
        if(paymentResult.updatedCoinBalance !== null && typeof paymentResult.updatedCoinBalance === "number" ) {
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
            {currentPage === "passenger-info" && ( <PassengerInfoPage signedInUser={signedInUser} initialPassengers={passengers} onContinue={handlePassengerContinue} /> )}
            {currentPage === "payment" && ( <PaymentPage passengers={passengers} signedInUser={signedInUser} booking={mockBookingData} onBack={handlePaymentBack} onPaymentSuccess={handlePaymentSuccess} onConfirmationContinue={handleConfirmationContinue} /> )}
            {currentPage === "confirmation" && completedPayment && ( <BookingConfirmation passengers={passengers} booking={mockBookingData} paymentResult={completedPayment} signedInUser={signedInUser} /> )}
            {currentPage === "login" && ( <LoginPage onCreateAccount={() => setCurrentPage("create-account")} onForgotPassword={() => setCurrentPage("forgot-password")} /> )}
            {currentPage === "forgot-password" && ( <ForgotPasswordPage onSignIn={() => setCurrentPage("login")} /> )}
            {currentPage === "create-account" && ( <CreateAccountPage onSignIn={() => setCurrentPage("login")} /> )}       
        </> 
    );
}

export default App;
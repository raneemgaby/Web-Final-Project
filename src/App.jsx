import { useState,useEffect } from "react";
import { PassengerInfoPage } from "./components/PassengerInfoPage";
import { PaymentPage } from "./components/paymentPage.jsx";
import { mockBookingData } from "./data/mockBookingData";
import { getAccount } from "./services/accountApi.js";

function App() {
    const [currentPage, setCurrentPage]= useState("passenger-info");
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

    function handlePassengerContinue(validatedPassengers) {
        setPassengers(validatedPassengers);
        setCurrentPage("payment");
    }

    function handlePaymentBack() {
        setCurrentPage("passenger-info");
    }
    
    function handlePaymentSuccess(paymentResult) {
        if ( paymentResult.updatedCoinBalance !== null && typeof paymentResult.updatedCoinBalance === "number" ) {
            setSignedInUser(previous => {
                if (!previous) {
                    return previous;
                }
                return { ...previous, coinBalance: paymentResult.updatedCoinBalance };
            });
        }
    }
    return (
        <>
            {currentPage === "passenger-info" && (<PassengerInfoPage signedInUser={signedInUser} initialPassengers={passengers} onContinue={handlePassengerContinue}/>)}
            {currentPage === "payment" && ( <PaymentPage passengers={passengers} signedInUser={signedInUser} booking={mockBookingData} onBack={handlePaymentBack} onPaymentSuccess={handlePaymentSuccess} /> )}
        </>
    );
}

export default App;
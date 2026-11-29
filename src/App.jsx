import { useState } from "react";
import { PassengerInfoPage } from "./components/PassengerInfoPage";
import { PaymentPage } from "./components/paymentPage.jsx";
import { mockBookingData } from "./data/mockBookingData";

function App() {
    const [currentPage, setCurrentPage]= useState("passenger-info");
    const [passengers, setPassengers]= useState([{id: 1,title: "",Gender: "",FirstName: "",lastName: "",DateOfBirth: "",Nationality: "",passportNumber: "",PassengerExpireDate: "",email: "",phone: ""}]);
    const signedInUser = null;

    function handlePassengerContinue(validatedPassengers) {
        setPassengers(validatedPassengers);
        setCurrentPage("payment");
    }

    function handlePaymentBack() {
        setCurrentPage("passenger-info");
    }

    return (
        <>
            {currentPage === "passenger-info" && (<PassengerInfoPage signedInUser={signedInUser} initialPassengers={passengers} onContinue={handlePassengerContinue}/>)}
            {currentPage === "payment" && (<PaymentPage passengers={passengers} signedInUser={signedInUser} booking={mockBookingData} onBack={handlePaymentBack}/>)}
        </>
    );
}

export default App;
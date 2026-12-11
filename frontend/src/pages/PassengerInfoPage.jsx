import { useState } from "react";
import { submitPassengerInformation } from "../services/passengerApi.js";
import "./PassengerInfo.css";
import {isPassengerValid} from "../../../shared/passengerValidation.js"
import { BookingLayout } from "../layouts/BookingLayout.jsx";
import { PassengerCard } from "../components/PassengerCard.jsx";
import { getMinimumPassportExpiry } from "../../../shared/bookingValidation.js";

//automatically fills the signed-in user's information for passenger 1
export function PassengerInfoPage({signedInUser,initialPassengers = [],onContinue,booking}){
    const [passengers, setPassengers]=useState(initialPassengers);
    const [isAccountHolder, setIsAccountHolder]=useState(null);
    const [submitAttempted,setSubmitAttempt]=useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [serverError, setServerError] = useState("");
    const [serverFieldErrors, setServerFieldErrors] = useState([]);
    const minimumPassportExpiry = getMinimumPassportExpiry(booking);

    function handlePassengerChange(index, updatedPassenger,fieldName) { //Updates the information of an individual passenger
        setServerError("");
        setPassengers((previous)=> previous.map((passenger,passengerIndex)=> passengerIndex===index? updatedPassenger: passenger));
        setServerFieldErrors((previous) =>
        previous.map((error) => {
            if (error.passengerNumber !== index + 1) {return error;}
            return {...error, missingFields:(error.missingFields ?? []).filter( (field)=> field !== fieldName), invalidFields:(error.invalidFields ?? []).filter((field) => field !== fieldName)};

            }).filter((error)=> (error.missingFields?.length ?? 0) > 0 || (error.invalidFields?.length ?? 0) > 0));
    }
    function handleAccountHolderChange(useAccount){ //Handles the Yes/No account holder question
        if (!signedInUser || useAccount === isAccountHolder) {
            return;
        }
        setServerError("");
        setIsAccountHolder(useAccount);
        setServerFieldErrors((previous)=> previous.filter((error) => error.passengerNumber !== 1));
        if (useAccount && signedInUser){ //Autofill only when the user clicks Yes
            setPassengers((previous) =>
                previous.map((passenger, index) =>
                    index === 0
                        ? {
                            ...passenger,
                            title:signedInUser.title?? "",
                            Gender:signedInUser.Gender?? signedInUser.gender ?? "",
                            FirstName:signedInUser.FirstName?? signedInUser.firstName ?? "",
                            lastName:signedInUser.lastName?? signedInUser.LastName ?? "",
                            DateOfBirth:signedInUser.DateOfBirth?? signedInUser.dateOfBirth ?? "",
                            Nationality:signedInUser.Nationality?? signedInUser.nationality ?? "",
                            passportNumber:signedInUser.passportNumber ?? "",
                            PassengerExpireDate:signedInUser.PassengerExpireDate?? signedInUser.passportExpiryDate ?? "",
                            email:signedInUser.email ?? "",
                            phone:signedInUser.phone ?? ""
                        }:passenger
                )
            );
        }
        else if (!useAccount && isAccountHolder === true){ //Clear autofilled information when switching from Yes to No
            setPassengers((previous) =>
                previous.map((passenger, index)=> index===0 ? {
                            ...passenger,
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
                        }: passenger
                )
            );
        }
    }
    const accountQuestionAnswered= !signedInUser || isAccountHolder!==null;  //Check whether the account holder question has been answered
    const isFormValid = passengers.length > 0 && accountQuestionAnswered && minimumPassportExpiry !== null && passengers.every((passenger) => isPassengerValid(passenger, minimumPassportExpiry)); //Check whether every passenger has valid information

    async function handleContinue(event){ //Handles the Continue button
        event.preventDefault();

        if(isSubmitting){ return ;}
        setServerError("");
        setServerFieldErrors([]);
        setSubmitAttempt(true);

        if (!minimumPassportExpiry) {
            setServerError( "Travel dates are unavailable. Please select your flight again." );
            return;
        }
        if (!isFormValid) {
            return;
        }
        setIsSubmitting(true);
        try{
            const result = await submitPassengerInformation(passengers);
            if (!result.ok) {
                setServerError(result.data.message || "Passenger submission failed.");
                setServerFieldErrors(Array.isArray(result.data.errors)? result.data.errors: []);
                return;
            }

            if (typeof onContinue === "function") {
                onContinue(passengers);
            } else {
                alert("Passenger information completed successfully.");
            }

        } catch (error) {
            setServerError("Unable to communicate with the server. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }
    return (
        <BookingLayout activePage="passenger-info" signedInUser={signedInUser} isSubmitting={isSubmitting} className="passenger-info-page" >
            <form className="passenger-list" onSubmit={handleContinue} noValidate>
                <fieldset  disabled={isSubmitting} className="passenger-fields">
                    {passengers.map((passenger, index) => (
                        <PassengerCard
                            key={passenger.id ?? index}
                            passenger={passenger}
                            signedInUser={signedInUser}
                            isAccountHolder={index===0? isAccountHolder: false}
                            onAccountHolderChange={index===0? handleAccountHolderChange: ()=>{} }
                            onPassengerChange={(updatedPassenger,fieldName)=> handlePassengerChange(index,updatedPassenger,fieldName)}
                            passengerNumber={index + 1}
                            submitAttempted={submitAttempted}
                            serverFieldError={serverFieldErrors.find( (error)=> error.passengerNumber===index+1)}
                            minimumPassportExpiry={minimumPassportExpiry} 
                        />
                    ))}
                </fieldset>
                {submitAttempted && !accountQuestionAnswered && (<p className="validation-message"> Please answer whether the ticket is for the signed-in account.</p> )}
                {submitAttempted && !isFormValid && accountQuestionAnswered && (<p className="validation-message"> Please complete all required passenger information with valid details before continuing.</p> )}
                {serverError && (<p className="server-error" role="alert">{serverError}</p>)}
                <button type="submit" className="continue-button" disabled={isSubmitting}>{isSubmitting? "Processing...":"Continue"}</button>
            </form>
        </BookingLayout>
    );
}


import { useEffect, useRef } from "react";
import "./BookingNavigation.css";

const pages = [
    {
        id: "search-results",
        label: "Search Results and Filter"
    },
    {
        id: "passenger-info",
        label: "Flight Details & Passenger Info"
    },
    {
        id: "payment",
        label: "Payment"
    },
    {
        id: "booking-confirmation",
        label: "Booking Confirmation"
    },
    {
        id: "e-ticket",
        label: "E-Ticket"
    },
    {
        id: "my-trips",
        label: "My Trips"
    }
];

export function BookingNavigation({ activePage, onBack, onConfirmationContinue, isSubmitting = false, isPaymentCompleted = false }) {
    const activeIndex = pages.findIndex( page => page.id === activePage ); //Finds the position of the current page

    const activeStepRef = useRef(null); //References the active navigation button

    useEffect(() => {
        activeStepRef.current?.scrollIntoView({ behavior: "auto", block: "nearest", inline: "center" }); //Automatically brings the current step into view on smaller screens
    }, [activePage]);

    function getPageAction(pageId) {
        if (isSubmitting) {
            return null;
        }

        if ( pageId === "passenger-info" && activePage === "payment" && !isPaymentCompleted ) {
            return onBack;
        }

        if ( pageId === "booking-confirmation" && activePage === "payment" && isPaymentCompleted ) {
            return onConfirmationContinue;
        }
        return null;
    }

    return (
        <nav className="booking-navigation" aria-label="Booking navigation" >
            {pages.map((page, index) => {
                const isActive = page.id === activePage; {/*Identifies the current step*/}
                const isCompleted = index < activeIndex; {/*Identifies previous steps*/}
                const action = getPageAction(page.id);

                return (
                    <button key={page.id} ref={isActive ? activeStepRef : null} type="button" className={`booking-step ${ isActive ? "active" : isCompleted ? "completed" : "upcoming" }`} aria-current={ isActive ? "step" : undefined } disabled={isActive || !action} onClick={action} >
                        <span className="booking-step-number"> {isCompleted ? "✓" : index + 1} </span> {/*Displays step numbers*/}
                        <span className="booking-step-label"> {page.label} </span>
                    </button>
                );
            })}
        </nav>
    );
}
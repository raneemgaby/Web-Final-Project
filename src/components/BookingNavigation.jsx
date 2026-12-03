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

    function getPageAction(pageId) {

        if ( pageId === "passenger-info" && activePage === "payment" && !isSubmitting && !isPaymentCompleted ) {
            return onBack;
        }

        if ( pageId === "booking-confirmation" && activePage === "payment" && isPaymentCompleted ) {
            return onConfirmationContinue;
        }

        return null;
    }

    return (
        <nav className="booking-navigation" aria-label="Booking navigation" >
            {pages.map(page => {

                const isActive = activePage === page.id;
                const action = getPageAction(page.id);

                return (
                    <button key={page.id} type="button" className={isActive ? "active" : ""} aria-current={isActive ? "step" : undefined} disabled={isActive || !action} onClick={action} > {page.label} </button>
                );
            })}
        </nav>
    );
}
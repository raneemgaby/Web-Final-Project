import { useEffect, useRef } from "react";
import "./BookingNavigation.css";

const pages = [
  {
    id: "search-results",
    label: "Search Results and Filter"
  },
  {
    id: "passenger-info",
    label: "Passenger Info"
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
    id: "my-trips",
    label: "My Trips"
  }
];

export function BookingNavigation({ activePage, signedInUser, onBack, onConfirmationContinue, isSubmitting = false, isPaymentCompleted = false }) {
  const visiblePages = signedInUser ? pages : pages.filter(page => page.id !== "my-trips");
  const activeIndex = visiblePages.findIndex(
    page => page.id === activePage
  );

  const activeStepRef = useRef(null);

  useEffect(() => {
    activeStepRef.current?.scrollIntoView({
      behavior: "auto",
      block: "nearest",
      inline: "center"
    });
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
      {visiblePages.map((page, index) => {
        const isActive = page.id === activePage;
        const isCompleted = index < activeIndex;
        const action = getPageAction(page.id);

        return (
          <button
            key={page.id}
            ref={isActive ? activeStepRef : null}
            type="button"
            className={`booking-step ${ isActive ? "active" : isCompleted ? "completed" : "upcoming" }`}
            aria-current={isActive ? "step" : undefined}
            disabled={isActive || !action}
            onClick={action}
          >
            <span className="booking-step-number">
              {isCompleted ? "✓" : index + 1}
            </span>

            <span className="booking-step-label">
              {page.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
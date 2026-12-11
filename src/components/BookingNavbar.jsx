import "./BookingNavbar.css";

function BookingNavbar({ currentStep = 1 }) {

  const steps = [
    "Search Results and Filter",
    "Passenger Info",
    "Payment",
    "Booking Confirmation"
  ];

  return (
    <nav
      className="booking-navbar"
      aria-label="Booking progress"
    >

      {steps.map((step, index) => {

        const stepNumber = index + 1;

        const isCompleted = stepNumber < currentStep;
        const isCurrent = stepNumber === currentStep;

        let stepClass = "booking-step";

        if (isCompleted) {
          stepClass += " completed-step";
        }

        if (isCurrent) {
          stepClass += " current-step";
        }

        return (
          <div
            key={step}
            className={stepClass}
            aria-current={isCurrent ? "step" : undefined}
          >

            <span className="booking-step-number">
              {isCompleted ? "✓" : stepNumber}
            </span>

            <span className="booking-step-name">
              {step}
            </span>

          </div>
        );

      })}

    </nav>
  );
}

export default BookingNavbar;
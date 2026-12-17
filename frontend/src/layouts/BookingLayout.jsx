import "./BookingLayout.css";
import { BookingNavigation } from "../components/BookingNavigation.jsx";
import { AccountHeader } from "../components/AccountHeader.jsx";

export function BookingLayout({ children, activePage, signedInUser, onBack, onConfirmationContinue, isSubmitting = false, isPaymentCompleted = false, className = "" }) {
  return (
    <main className={`booking-layout ${className}`}>
      <AccountHeader signedInUser={signedInUser} isSubmitting={isSubmitting} isPaymentCompleted={isPaymentCompleted} />
      <BookingNavigation activePage={activePage} signedInUser={signedInUser} onBack={onBack} onConfirmationContinue={onConfirmationContinue} isSubmitting={isSubmitting} isPaymentCompleted={isPaymentCompleted} />
      {children}
    </main>
  );
}
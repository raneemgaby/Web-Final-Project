import { useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";
import "./AccountHeader.css";

export function AccountHeader({ signedInUser, isSubmitting = false, isPaymentCompleted = false }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dialogRef = useRef(null);
  const destinationRef = useRef("/");
  const firstName = signedInUser?.FirstName ?? signedInUser?.firstName ?? "";
  const lastName = signedInUser?.lastName ?? signedInUser?.LastName ?? "";

  function handleNavigation(event, destination) {
    if (isSubmitting) {
      event.preventDefault();
      return;
    }

    const isCheckout = pathname === "/passenger-info" || pathname === "/payment";

    if (isCheckout && !isPaymentCompleted) {
      event.preventDefault();
      destinationRef.current = destination;
      dialogRef.current?.showModal();
    }
  }

  function confirmNavigation() {
    if (isSubmitting) {
      return;
    }
    dialogRef.current?.close();
    navigate(destinationRef.current);
  }

  return (
    <header className="cloud-navbar account-header">
      <div className="navbar-top">
        <Link to="/" className="navbar-logo" aria-disabled={isSubmitting} onClick={(event) => handleNavigation(event, "/")} >
          <span aria-hidden="true">{"\u2708"}</span>
          Cloud Airlines
        </Link>

        {signedInUser && (
          <Link to="/account" className="navbar-sign-in" aria-disabled={isSubmitting} onClick={(event) => handleNavigation(event, "/account") } >
            {firstName} {lastName}
          </Link>
        )}
      </div>

      <dialog ref={dialogRef} className="account-leave-dialog" aria-labelledby="account-leave-title" >
        <h2 id="account-leave-title"> Leave your booking? </h2>
        <p> Your unfinished booking information may be lost if you leave this page. </p>

        <div className="account-dialog-actions">
          <button type="button" className="account-stay-button" onClick={() => dialogRef.current?.close()} autoFocus >
            Stay here
          </button>
          <button type="button" className="account-leave-button" disabled={isSubmitting} onClick={confirmNavigation} >
            Leave page
          </button>
        </div>
      </dialog>
    </header>
  );
}
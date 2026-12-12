import { useEffect, useRef, useState } from "react";
import "../styles/WelcomePage.css";

function WelcomePage() {
  const dialogRef = useRef(null);

  const [isVisible, setIsVisible] = useState(() => {
    try {
      return sessionStorage.getItem("cloudWelcomeSeen") !== "true";
    } catch {
      return true;
    }
  });

  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (!isVisible) return;

    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;

    dialog.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow = previousOverflow;
    };
  }, [isVisible]);

  function handleEnter() {
    if (isClosing) return;

    try {
      sessionStorage.setItem("cloudWelcomeSeen", "true");
    } catch {
      // Continue even if session storage is unavailable.
    }

    setIsClosing(true);
  }

  function handleAnimationEnd(event) {
    if (event.target === event.currentTarget && isClosing) {
      setIsVisible(false);
    }
  }

  function handleCancel(event) {
    event.preventDefault();
    handleEnter();
  }

  if (!isVisible) {
    return null;
  }

  return (
    <dialog
      ref={dialogRef}
      className={`welcome-page ${isClosing ? "welcome-closing" : ""}`}
      aria-label="Welcome to Cloud Airlines"
      onAnimationEnd={handleAnimationEnd}
      onCancel={handleCancel}
    >
      <button
        type="button"
        className="welcome-screen"
        onClick={handleEnter}
        aria-label="Enter Cloud Airlines"
      >
        <img
          src="/images/cloud-airlines-welcome.png"
          alt="Cloud Airlines airplane flying above the clouds"
          className="welcome-image"
        />
      </button>
    </dialog>
  );
}

export default WelcomePage;
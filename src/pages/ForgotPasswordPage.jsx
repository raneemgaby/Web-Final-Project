import { useState } from "react";
import { AuthLayout } from "../layouts/AuthLayout.jsx";
import { validateRecoveryEmail } from "../utils/authValidation.js";
import "./ForgotPasswordPage.css";

export function ForgotPasswordPage({ onSignIn }) {

    const [email,setEmail]=useState("");
    const [error,setError]=useState("");
    const [submitAttempted,setSubmitAttempted]=useState(false);

    function handleChange(event) {
        const updatedEmail=event.target.value;
        setEmail(updatedEmail);

        if (submitAttempted) {
            setError(validateRecoveryEmail(updatedEmail));
        }
    }

    function handleSubmit(event) {
        event.preventDefault();
        setSubmitAttempted(true);
        const validationError= validateRecoveryEmail(email);
        setError(validationError);

        if (validationError) {
            return;
        }

        // Email delivery will be connected to the backend later.
    }

    return (
        <AuthLayout>
            <h1>Forgot your password?</h1>
            <p className="recovery-description"> Enter the email address associated with your Cloud Airlines account to reset your password. </p>

            <form className="recovery-form" onSubmit={handleSubmit} noValidate >

                <label>
                    Email address
                    <input type="email" name="email" value={email} onChange={handleChange} placeholder="Enter your email address" autoComplete="email" className={error ? "invalid-input" :""} aria-invalid={Boolean(error)} required />
                    {error && ( <span className="recovery-error"> {error} </span> )}
                </label>

                <button type="submit" className="recovery-button" > Send Verification Code </button>
            </form>

            <div className="recovery-signin">
                <button type="button" onClick={onSignIn} > Back to Sign In </button>
            </div>

        </AuthLayout>
    );
}

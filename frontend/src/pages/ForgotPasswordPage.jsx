import { useState } from "react";
import { AuthLayout } from "../layouts/AuthLayout.jsx";
import { PasswordInput } from "../components/PasswordInput.jsx";
import { validateRecoveryEmail, validateVerificationCode, validatePasswordReset } from "../../../shared/authValidation.js";
import { requestPasswordReset, verifyRecoveryCode, resetPassword } from "../services/authApi.js";
import "./ForgotPasswordPage.css";

export function ForgotPasswordPage({ onSignIn }) {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [submitAttempted, setSubmitAttempted] = useState(false);
    const [step, setStep] = useState("email");
    const [verificationCode, setVerificationCode] = useState("");
    const [passwordData, setPasswordData] = useState({ password: "", confirmPassword: "" });
    const [passwordErrors, setPasswordErrors] = useState({});
    const [resetToken, setResetToken] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [serverError, setServerError] = useState("");

    function handleChange(event) {
        const updatedEmail = event.target.value;
        setEmail(updatedEmail);
        setServerError("");
        if (submitAttempted) {
            setError(validateRecoveryEmail(updatedEmail));
        }
    }

    async function handleEmailSubmit(event) {
        event.preventDefault();
        if (isSubmitting) {
            return;
        }
        setSubmitAttempted(true);
        setServerError("");
        const validationError = validateRecoveryEmail(email);
        setError(validationError);
        if (validationError) {
            return;
        }
        setIsSubmitting(true);
        try {
            const response = await requestPasswordReset(email);
            if (!response.ok) { 
                setServerError( response.data.message || "Unable to request verification code." );
                return;
            }
            setEmail(email.trim().toLowerCase());
            setVerificationCode("");
            setResetToken("");
            setError("");
            setSubmitAttempted(false);
            setStep("verification");
        } catch (error) {
            setServerError( "Unable to connect to the server. Please try again." );
        } finally {
            setIsSubmitting(false);
        }
    }

    function handleCodeChange(event) {
        const updatedCode = event.target.value.replace(/\D/g, "").slice(0, 6);
        setVerificationCode(updatedCode);
        setServerError("");
        if (submitAttempted) {
            setError(validateVerificationCode(updatedCode));
        }
    }

    async function handleCodeSubmit(event) {
        event.preventDefault();
        if (isSubmitting) {
            return;
        }
        setSubmitAttempted(true);
        setServerError("");
        const validationError = validateVerificationCode(verificationCode);
        setError(validationError);
        if (validationError) {
            return;
        }
        setIsSubmitting(true);
        try {
            const response = await verifyRecoveryCode( email, verificationCode );
            if (!response.ok) {
                setServerError( response.data.message || "Unable to verify code." );
                return;
            }
            setResetToken(response.data.resetToken);
            setVerificationCode("");
            setError("");
            setSubmitAttempted(false);
            setStep("reset");
        } catch (error) {
            setServerError( "Unable to connect to the server. Please try again." );
        } finally {
            setIsSubmitting(false);
        }
    }

    function handlePasswordChange(event) {
        const { name, value } = event.target;
        const updatedData = { ...passwordData, [name]: value };
        setPasswordData(updatedData);
        setServerError("");
        if (submitAttempted) {
            setPasswordErrors( validatePasswordReset(updatedData) );
        }
    }

    async function handlePasswordSubmit(event) {
        event.preventDefault();
        if (isSubmitting) {
            return;
        }
        setSubmitAttempted(true);
        setServerError("");
        const validationErrors = validatePasswordReset(passwordData);
        setPasswordErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) {
            return;
        }
        setIsSubmitting(true);
        try {
            const response = await resetPassword( email, resetToken, passwordData );
            if (!response.ok) {
                setPasswordErrors(response.data.errors || {});
                setServerError( response.data.message || "Unable to reset password." );
                return;
            }
            setPasswordData({ password: "", confirmPassword: "" });
            setResetToken("");
            setVerificationCode("");
            setPasswordErrors({});
            setError("");
            setSubmitAttempted(false);
            setStep("success");
        } catch (error) {
            setServerError( "Unable to connect to the server. Please try again." );
        } finally {
            setIsSubmitting(false);
        }
    }

    function handleChangeEmail() {
        setVerificationCode("");
        setResetToken("");
        setPasswordData({ password: "", confirmPassword: "" });
        setPasswordErrors({});
        setServerError("");
        setError("");
        setSubmitAttempted(false);
        setStep("email");
    }
    return (
        <AuthLayout>
            {step === "email" && (
                <>
                    <h1>Forgot your password?</h1>
                    <p className="recovery-description"> Enter the email address associated with your Cloud Airlines account to reset your password. </p>

                    <form className="recovery-form" onSubmit={handleEmailSubmit} noValidate >                        
                        <fieldset className="auth-fieldset" disabled={isSubmitting} >
                            <label>
                                Email address
                                <input type="email" name="email" value={email} onChange={handleChange} placeholder="Enter your email address" autoComplete="email" className={error ? "invalid-input" : ""} aria-invalid={Boolean(error)} required />
                                {error && ( <span className="recovery-error"> {error} </span> )}
                            </label>

                            {serverError && ( <div className="auth-server-error" role="alert"> {serverError} </div> )}
                            <button type="submit" className="recovery-button" > {isSubmitting ? "Sending code..." : "Send Verification Code"} </button>

                        </fieldset>
                    </form>
                </>
            )}

            {step === "verification" && (
                <>
                    <h1>Verify your email</h1>
                    <p className="recovery-description"> If an account exists with this email address, a verification code will be sent. </p>

                    <p className="recovery-email"> {email} </p>

                    <p className="recovery-description"> Enter the six-digit code. The code is valid for 5 minutes. </p>

                    <form className="recovery-form" onSubmit={handleCodeSubmit} noValidate >
                        <fieldset className="auth-fieldset" disabled={isSubmitting} >
                            <label>
                                Verification code
                                <input type="text" name="verificationCode" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={verificationCode} onChange={handleCodeChange} placeholder="000000" className={`verification-code ${error ? "invalid-input" : ""}`} aria-invalid={Boolean(error)} required />
                                {error && ( <span className="recovery-error"> {error} </span> )}
                            </label>

                            {serverError && ( <div className="auth-server-error" role="alert"> {serverError} </div> )}
                            <button type="submit" className="recovery-button" > {isSubmitting ? "Verifying..." : "Verify Code"} </button>
                            <button type="button" className="recovery-link" onClick={handleChangeEmail} > Change email address or request a new code </button>
                        </fieldset>
                    </form>
                </>
            )}

            {step === "reset" && (
                <>
                    <h1>Create a new password</h1>

                    <p className="recovery-description"> Choose a new password for your Cloud Airlines account. </p>

                    <form className="recovery-form" onSubmit={handlePasswordSubmit} noValidate >
                        <fieldset className="auth-fieldset" disabled={isSubmitting} >
                            <PasswordInput label="New password" name="password" value={passwordData.password} onChange={handlePasswordChange} error={passwordErrors.password} placeholder="Enter your new password" autoComplete="new-password" />
                            {!passwordErrors.password && ( <p className="recovery-password-requirements"> Use at least 8 characters, including uppercase, lowercase and a number. </p> )}
                            <PasswordInput label="Confirm new password" name="confirmPassword" value={passwordData.confirmPassword} onChange={handlePasswordChange} error={passwordErrors.confirmPassword} placeholder="Confirm your new password" autoComplete="new-password" />
                            {serverError && ( <div className="auth-server-error" role="alert"> {serverError} </div> )}
                            <button type="submit" className="recovery-button" > {isSubmitting ? "Resetting password..." : "Reset Password"} </button>
                            <button type="button" className="recovery-link" onClick={handleChangeEmail} > Restart password recovery </button>
                        </fieldset>
                    </form>
                </>
            )}

            {step === "success" && (
                <div className="recovery-success">
                    <div className="recovery-success-icon"> ✓ </div>
                    <h1>Password reset successfully</h1>
                    <p className="recovery-description"> Your password has been changed successfully. You can now sign in using your new password. </p>
                    <button type="button" className="recovery-button" onClick={onSignIn} > Sign In </button>
                </div>
            )}

            {step !== "success" && (
                <div className="recovery-signin">
                    <button type="button" onClick={onSignIn} disabled={isSubmitting} > Back to Sign In </button>
                </div>
            )}

        </AuthLayout>
    );
}
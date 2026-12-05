import { useState } from "react";
import { AuthLayout } from "../layouts/AuthLayout.jsx";
import { validateRecoveryEmail, validateVerificationCode, validatePasswordReset } from "../../shared/authValidation.js";
import "./ForgotPasswordPage.css";

export function ForgotPasswordPage({ onSignIn }) {

    const [email,setEmail]=useState("");
    const [error,setError]=useState("");
    const [submitAttempted,setSubmitAttempted]=useState(false);

    const [step, setStep] = useState("email");
    const [verificationCode, setVerificationCode] = useState("");
    const [passwordData, setPasswordData] = useState({ password: "", confirmPassword: "" });
    const [passwordErrors, setPasswordErrors] = useState({});

    function handleChange(event) {
        const updatedEmail=event.target.value;
        setEmail(updatedEmail);

        if (submitAttempted) {
            setError(validateRecoveryEmail(updatedEmail));
        }
    }

    function handleEmailSubmit(event) {
        event.preventDefault();
        setSubmitAttempted(true);
        const validationError = validateRecoveryEmail(email);
        setError(validationError);

        if (validationError) {
            return;
        }
    // Temporary frontend preview.
    // Backend email delivery will be connected later.
        setError("");
        setSubmitAttempted(false);
        setStep("verification");
    }

    function handleCodeChange(event) {
        const updatedCode = event.target.value .replace(/\D/g, "") .slice(0, 6);
        setVerificationCode(updatedCode);
        if (submitAttempted) {
            setError(validateVerificationCode(updatedCode));
        }
    }
    
    function handleCodeSubmit(event) {
        event.preventDefault();
        setSubmitAttempted(true);
        const validationError = validateVerificationCode(verificationCode);
        setError(validationError);

        if (validationError) {
            return;
        }
    //Actual code verification requires the backend.

        setError("");
        setSubmitAttempted(false);
        setStep("reset");
    }

    function handlePasswordChange(event) {
        const { name,value }= event.target;
        const updatedData= { ...passwordData, [name]:value };
        setPasswordData(updatedData);

        if (submitAttempted) {
            setPasswordErrors(validatePasswordReset(updatedData) );
        }
    }
     
    function handlePasswordSubmit(event) {
        event.preventDefault();
        setSubmitAttempted(true);
        const validationErrors = validatePasswordReset(passwordData);
        setPasswordErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return;
       }

    //Actual account password is changed yet.
        setPasswordData({ password: "", confirmPassword: "" });
        setVerificationCode("");
        setPasswordErrors({});
        setSubmitAttempted(false);
        setStep("success");
    }

    function handleChangeEmail(){  //allows the user to return to the email stage if they entered the wrong email address
        setVerificationCode("");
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
                            <label>
                                Email address
                                <input type="email" name="email" value={email} onChange={handleChange} placeholder="Enter your email address" autoComplete="email" className={error ? "invalid-input" : ""} aria-invalid={Boolean(error)} required />
                                {error && ( <span className="recovery-error"> {error} </span> )}
                            </label>
                            <button type="submit" className="recovery-button" > Send Verification Code </button>
                        </form>
                    </>
                )}

                {step === "verification" && (
                    <>
                        <h1>Verify your email</h1>
                        <p className="recovery-description"> Enter the six-digit verification code for: </p>
                        <p className="recovery-email"> {email} </p>
                        <p className="recovery-preview-notice"> Demo mode: No email has been sent. Enter any six-digit code to preview the next stage. </p>

                        <form className="recovery-form" onSubmit={handleCodeSubmit} noValidate >
                            <label>
                                Verification code
                                <input type="text" name="verificationCode" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={verificationCode} onChange={handleCodeChange} placeholder="000000" className={`verification-code ${ error ? "invalid-input" : "" }`} aria-invalid={Boolean(error)} required />
                                {error && ( <span className="recovery-error"> {error} </span> )}
                            </label>

                            <button type="submit" className="recovery-button" > Verify Code </button>
                            <button type="button" className="recovery-link" onClick={handleChangeEmail} > Change email address </button>
                        </form>
                    </>
                )}

                {step === "reset" && (
                    <>
                        <h1>Create a new password</h1>
                        <p className="recovery-description"> Choose a new password for your Cloud Airlines account. </p>
                        <form className="recovery-form" onSubmit={handlePasswordSubmit} noValidate >
                            <PasswordInput label="New password" name="password" value={passwordData.password} onChange={handlePasswordChange} error={passwordErrors.password} placeholder="Enter your new password" autoComplete="new-password" />
                            {!passwordErrors.password && ( <p className="recovery-password-requirements"> Use at least 8 characters, including uppercase, lowercase and a number. </p> )}

                            <PasswordInput label="Confirm new password" name="confirmPassword" value={passwordData.confirmPassword} onChange={handlePasswordChange} error={passwordErrors.confirmPassword} placeholder="Confirm your new password" autoComplete="new-password" />
                            <button type="submit" className="recovery-button" > Reset Password </button>
                        </form>
                    </> 
                )}

                {step === "success" && (
                    <div className="recovery-success">
                        <div className="recovery-success-icon"> ✓ </div>
                        <h1>Reset preview completed</h1>
                        <p className="recovery-description"> Your new password passed validation.</p>
                        <button type="button" className="recovery-button" onClick={onSignIn} > Sign In </button>

                    </div>
                )}
                {step !== "success" && (
                    <div className="recovery-signin">
                        <button type="button" onClick={onSignIn} >Back to Sign In </button>
                    </div>
                )}

        </AuthLayout>
    );
}

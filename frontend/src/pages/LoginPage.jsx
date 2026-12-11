import "./LoginPage.css";
import { useState } from "react";
import { validateLogin } from "../../../shared/authValidation.js";
import { AuthLayout } from "../layouts/AuthLayout.jsx";
import { PasswordInput } from "../components/PasswordInput.jsx";
import { loginAccount } from "../services/authApi.js";

export function LoginPage({ onCreateAccount, onForgotPassword, onLoginSuccess, onContinueAsGuest, registrationMessage }) {
    const [loginData, setLoginData] = useState({ identifier: "", password: "", rememberMe: false });
    const [errors, setErrors] = useState({});
    const [submitAttempted, setSubmitAttempted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [serverError, setServerError] = useState("");

    function handleChange(event) {
        const { name, value, type, checked } = event.target;
        const updatedData = { ...loginData, [name]: type === "checkbox" ? checked : value };
        setLoginData(updatedData);
        setServerError("");
        if (submitAttempted) {
            setErrors(validateLogin(updatedData));
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (isSubmitting) {
            return;
        }
        setSubmitAttempted(true);
        setServerError("");
        const validationErrors = validateLogin(loginData);
        setErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) {
            return;
        }
        setIsSubmitting(true);
        try {
            const response = await loginAccount(loginData);
            if (!response.ok) {
                setErrors(response.data.errors || {});
                setServerError( response.data.message || "Unable to sign in." );
                return;
            }
            onLoginSuccess(response.data.account);

        } catch (error) {
            setServerError( "Unable to connect to the server. Please try again." );
        } finally {
            setIsSubmitting(false);
        }
    }

    async function handleGuestContinue() {
        if (isSubmitting) {
            return;
        }
        setServerError("");
        setIsSubmitting(true);
        try {
            await onContinueAsGuest();
        }catch (error) {
            setServerError( "Unable to continue as guest. Please try again." );
        }finally {
            setIsSubmitting(false);
        }
    }

    return (
        <AuthLayout>
            <h1>Welcome back</h1>
            <p className="login-description"> Sign in to your Cloud Airlines account to manage your bookings and e-tickets. </p>
            {registrationMessage && ( <div className="auth-success-message" role="status"> {registrationMessage} </div>
)}
            <form className="login-form" onSubmit={handleSubmit} noValidate >
                <fieldset className="auth-fieldset" disabled={isSubmitting} >
                    
                    <label>
                        Passenger ID or Email
                        <input type="text" name="identifier" placeholder="Enter your passenger ID or email" autoComplete="username" value={loginData.identifier} onChange={handleChange} className={errors.identifier ? "invalid-input" : ""} aria-invalid={Boolean(errors.identifier)} required />
                        {errors.identifier && ( <span className="login-error"> {errors.identifier} </span> )}
                    </label>

                    <PasswordInput label="Password" name="password" value={loginData.password} onChange={handleChange} error={errors.password} placeholder="Enter your password" autoComplete="current-password" />

                    <div className="login-options">
                        <label className="remember-me">
                            <input type="checkbox" name="rememberMe" checked={loginData.rememberMe} onChange={handleChange} /> Remember me
                        </label>
                        <button type="button" className="forgot-password-button" onClick={onForgotPassword} > Forgot password? </button>
                    </div>

                    {serverError && ( <div className="auth-server-error" role="alert"> {serverError} </div> )}
                    <button type="submit" className="login-button"> {isSubmitting ? "Signing in..." : "Sign In"} </button>
                </fieldset>
            </form>

            <div className="login-divider"> <span>or</span> </div>
            <button type="button" className="guest-button" onClick={handleGuestContinue} disabled={isSubmitting} > Continue as Guest </button>
            
            <div className="create-account-section">
                <span>Don't have an account?</span>
                <button type="button" className="create-account-button" onClick={onCreateAccount} disabled={isSubmitting} > Create account </button>
            </div>
        </AuthLayout>
    );
}
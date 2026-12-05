import "./LoginPage.css";
import { useState } from "react";
import { validateLogin } from "../../shared/authValidation.js";
import { AuthLayout } from "../layouts/AuthLayout.jsx";

export function LoginPage({ onCreateAccount,onForgotPassword }) {
    const [loginData, setLoginData] = useState({ identifier: "", password: "", rememberMe: false });
    const [errors, setErrors] = useState({});
    const [submitAttempted, setSubmitAttempted] = useState(false);
    
    function handleChange(event) {
        const { name, value, type, checked } = event.target;
        const updatedData = { ...loginData, [name]: type === "checkbox" ? checked : value };
        setLoginData(updatedData);
        if (submitAttempted) {
            setErrors(validateLogin(updatedData));
        }
    }
     
    function handleSubmit(event) {
        event.preventDefault();
        setSubmitAttempted(true);
        const validationErrors = validateLogin(loginData);
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) { //stops the submission if there are validation errors
            return;
        }
    }

    return (
        <AuthLayout>
                <h1>Welcome back</h1>

                <p className="login-description"> Sign in to your Cloud Airlines account to manage your bookings and e-tickets. </p>

                <form className="login-form" onSubmit={handleSubmit} noValidate > {/*noValidate disables the browser's automatic validation messages so that we can display our own red error messages*/}

                    <label>
                        Passenger ID or Email
                        <input type="text" name="identifier" placeholder="Enter your passenger ID or email" autoComplete="username" value={loginData.identifier} onChange={handleChange} className={errors.identifier ? "invalid-input" : ""} aria-invalid={Boolean(errors.identifier)} required />
                        {errors.identifier && ( <span className="login-error"> {errors.identifier} </span> )}
                    </label>

                    <label>
                        Password
                        <input type="password" name="password" placeholder="Enter your password" autoComplete="current-password" value={loginData.password} onChange={handleChange} className={errors.password ? "invalid-input" : ""} aria-invalid={Boolean(errors.password)} required />
                        {errors.password && ( <span className="login-error"> {errors.password} </span> )}
                    </label>

                    <div className="login-options">

                        <label className="remember-me">
                            <input type="checkbox" name="rememberMe" checked={loginData.rememberMe} onChange={handleChange} />
                            Remember me
                        </label>

                        <button type="button" className="forgot-password-button" onClick={onForgotPassword} >Forgot password? </button>

                    </div>

                    <button type="submit" className="login-button" > Sign In </button>

                </form>

                <div className="login-divider">
                    <span>or</span>
                </div>

                <button type="button" className="guest-button" > Continue as Guest </button>

                <div className="create-account-section">
                    <span>Don't have an account?</span>
                    <button type="button" className="create-account-button" onClick={onCreateAccount} > Create account </button>
                </div>

        </AuthLayout>
    );
}
import { useState } from "react";
import { AuthLayout } from "../layouts/AuthLayout.jsx";
import { PasswordInput } from "../components/PasswordInput.jsx";
import "./CreateAccountPage.css";
import { validateRegistration } from "../../../shared/authValidation.js";
import { nationalities } from "../../../shared/nationalities.js";
import { registerAccount } from "../services/authApi.js";
import { DatePicker } from "../components/DatePicker.jsx";

export function CreateAccountPage({ onSignIn, onRegistrationSuccess }) {

    const [accountData, setAccountData] = useState({
        title: "",
        Gender: "",
        FirstName: "",
        lastName: "",
        DateOfBirth: "",
        Nationality: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        acceptedTerms: false
    });
 
    const [errors, setErrors] = useState({});
    const [submitAttempted, setSubmitAttempted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [serverError, setServerError] = useState("");
    const earliestBirthDate = new Date(1900, 0, 1);

    const latestBirthDate = new Date();
    latestBirthDate.setHours(0, 0, 0, 0);
    latestBirthDate.setFullYear(latestBirthDate.getFullYear() - 18);

    function updateAccountField(name, value) {
        const updatedData = { ...accountData, [name]: value };
        setAccountData(updatedData);
        setServerError("");
        if (submitAttempted) {
            setErrors(validateRegistration(updatedData));
        }
    }
    function handleChange(event) {
        const { name, value, type, checked } = event.target;
        updateAccountField( name, type === "checkbox" ? checked : value );
    }
    function handleDateChange(value) {
        updateAccountField("DateOfBirth", value);
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (isSubmitting) {
            return;
        }
        setSubmitAttempted(true);
        setServerError("");
        const validationErrors = validateRegistration(accountData);
        setErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) {
            return;
        }
        setIsSubmitting(true);
        try {
            const response = await registerAccount(accountData);
            if (!response.ok) {
                setErrors(response.data.errors || {});
                setServerError( response.data.message || "Unable to create account." );
                return;
            }
            onRegistrationSuccess(response.data.account);
        }catch(error) {
            setServerError( "Unable to connect to the server. Please try again." );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
    <AuthLayout>
        <h1>Create your account</h1>
        <p className="register-description"> Join Cloud Airlines to manage your bookings, access your e-tickets and earn Cloud Coins. </p>

        <form className="register-form" onSubmit={handleSubmit} noValidate>
            <fieldset className="auth-fieldset" disabled={isSubmitting}>
                <h3>Personal information</h3>

                <div className="register-grid">
                    <label>
                        Title
                        <select name="title" value={accountData.title} onChange={handleChange} className={errors.title ? "invalid-input" : ""} aria-invalid={Boolean(errors.title)} required >
                            <option value="">Select title</option>
                            <option value="Mr">Mr</option>
                            <option value="Mrs">Mrs</option>
                            <option value="Ms">Ms</option>
                            <option value="Miss">Miss</option>
                            <option value="Dr">Dr</option>
                        </select>
                        {errors.title && ( <span className="register-error"> {errors.title} </span> )}
                    </label>

                    <label>
                        Gender
                        <select name="Gender" value={accountData.Gender} onChange={handleChange} className={errors.Gender ? "invalid-input" : ""} aria-invalid={Boolean(errors.Gender)} required >
                            <option value="">Select gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                        </select>
                        {errors.Gender && ( <span className="register-error"> {errors.Gender} </span> )}
                    </label>

                    <label>
                        First name
                        <input type="text" name="FirstName" value={accountData.FirstName} onChange={handleChange} placeholder="First name" autoComplete="given-name" className={errors.FirstName ? "invalid-input" : ""} aria-invalid={Boolean(errors.FirstName)} required />
                        {errors.FirstName && ( <span className="register-error"> {errors.FirstName} </span> )}
                    </label>

                    <label>
                        Last name
                        <input type="text" name="lastName" value={accountData.lastName} onChange={handleChange} placeholder="Last name" autoComplete="family-name" className={errors.lastName ? "invalid-input" : ""} aria-invalid={Boolean(errors.lastName)} required />
                        {errors.lastName && ( <span className="register-error"> {errors.lastName} </span> )}
                    </label>

                    <div className="register-date-field">
                        <span>Date of birth</span>
                        <DatePicker value={accountData.DateOfBirth} onChange={handleDateChange} placeholder="Select date of birth" minDate={earliestBirthDate} maxDate={latestBirthDate} error={errors.DateOfBirth} />
                        {errors.DateOfBirth && ( <span className="register-error"> {errors.DateOfBirth} </span> )}
                    </div>

                    <label>
                        Nationality
                        <select name="Nationality" value={accountData.Nationality} onChange={handleChange} className={errors.Nationality ? "invalid-input" : ""} aria-invalid={Boolean(errors.Nationality)} required >
                            <option value="">Select nationality</option>
                            {nationalities.map(nationality => ( <option key={nationality} value={nationality}> {nationality} </option> ))}
                        </select>
                        {errors.Nationality && ( <span className="register-error"> {errors.Nationality} </span> )}
                    </label>
                </div>

                <h3>Contact information</h3>
                <label>
                    Email address
                    <input type="email" name="email" value={accountData.email} onChange={handleChange} placeholder="Enter your email address" autoComplete="email" className={errors.email ? "invalid-input" : ""} aria-invalid={Boolean(errors.email)} required />
                    {errors.email && ( <span className="register-error"> {errors.email} </span> )}
                </label>

                <label>
                    Phone number
                    <input type="tel" name="phone" value={accountData.phone} onChange={handleChange} placeholder="Enter your phone number" autoComplete="tel" className={errors.phone ? "invalid-input" : ""} aria-invalid={Boolean(errors.phone)} required />
                    {errors.phone && ( <span className="register-error"> {errors.phone} </span> )}
                </label>

                <h3>Account security</h3>
                <PasswordInput label="Password" name="password" value={accountData.password} onChange={handleChange} error={errors.password} placeholder="Create a password" autoComplete="new-password" />
                {!errors.password && ( <p className="password-requirements"> Use at least 8 characters, including an uppercase letter, a lowercase letter and a number. </p> )}
                <PasswordInput label="Confirm password" name="confirmPassword" value={accountData.confirmPassword} onChange={handleChange} error={errors.confirmPassword} placeholder="Confirm your password" autoComplete="new-password" />
               
                <label className="register-terms">
                    <input type="checkbox" name="acceptedTerms" checked={accountData.acceptedTerms} onChange={handleChange} aria-invalid={Boolean(errors.acceptedTerms)} required />
                    I agree to the Terms and Conditions.
                </label>

                {errors.acceptedTerms && ( <span className="register-error"> {errors.acceptedTerms} </span> )}
                {serverError && ( <div className="auth-server-error" role="alert"> {serverError} </div> )}
                <button type="submit" className="register-button"> {isSubmitting ? "Creating account..." : "Create Account"} </button>

            </fieldset>
        </form>

        <div className="register-signin">
            <span>Already have an account?</span>
            <button type="button" onClick={onSignIn} disabled={isSubmitting} > Sign In </button>
        </div>
    </AuthLayout>
);
}
import { useState } from "react";
import { AuthLayout } from "../layouts/AuthLayout.jsx";
import { PasswordInput } from "../components/PasswordInput.jsx";
import "./CreateAccountPage.css";

export function CreateAccountPage({ onSignIn }) {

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

    function handleChange(event) {
        const { name, value, type, checked } = event.target;

        setAccountData(previous => ({ ...previous, [name]: type === "checkbox" ? checked : value }));
    }

    function handleSubmit(event) {
        event.preventDefault();

        // Registration validation and backend
        // connection will be added later.
    }

    return (
        <AuthLayout>

            <h1>Create your account</h1>

            <p className="register-description"> Join Cloud Airlines to manage your bookings, access your e-tickets and earn Cloud Coins. </p>

            <form className="register-form" onSubmit={handleSubmit} noValidate >

                <h3>Personal information</h3>

                <div className="register-grid">

                    <label>
                        Title
                        <select name="title" value={accountData.title} onChange={handleChange} required >
                            <option value="">Select title</option>
                            <option value="Mr">Mr</option>
                            <option value="Mrs">Mrs</option>
                            <option value="Ms">Ms</option>
                            <option value="Miss">Miss</option>
                            <option value="Dr">Dr</option>
                        </select>
                    </label>

                    <label>
                        Gender
                        <select name="Gender" value={accountData.Gender} onChange={handleChange} required >
                            <option value="">Select gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                        </select>
                    </label>

                    <label>
                        First name
                        <input type="text" name="FirstName" value={accountData.FirstName} onChange={handleChange} placeholder="First name" autoComplete="given-name" required />
                    </label>

                    <label>
                        Last name
                        <input type="text" name="lastName" value={accountData.lastName} onChange={handleChange} placeholder="Last name" autoComplete="family-name" required />
                    </label>

                    <label>
                        Date of birth
                        <input type="date" name="DateOfBirth" value={accountData.DateOfBirth} onChange={handleChange} autoComplete="bday" required />
                    </label>

                    <label>
                        Nationality
                        <input type="text" name="Nationality" value={accountData.Nationality} onChange={handleChange} placeholder="Nationality" required />
                    </label>

                </div>

                <h3>Contact information</h3>

                <label>
                    Email address
                    <input type="email" name="email" value={accountData.email} onChange={handleChange} placeholder="Enter your email address" autoComplete="email" required />
                </label>

                <label>
                    Phone number
                    <input type="tel" name="phone" value={accountData.phone} onChange={handleChange} placeholder="Enter your phone number" autoComplete="tel" required />
                </label>

                <h3>Account security</h3>
                <PasswordInput label="Password" name="password" value={accountData.password} onChange={handleChange} placeholder="Create a password" autoComplete="new-password" />
                <PasswordInput label="Confirm password" name="confirmPassword" value={accountData.confirmPassword} onChange={handleChange} placeholder="Confirm your password" autoComplete="new-password" />
                
                <label className="register-terms">
                    <input type="checkbox" name="acceptedTerms" checked={accountData.acceptedTerms} onChange={handleChange} required />
                    I agree to the Terms and Conditions.
                </label>

                <button type="submit" className="register-button" > Create Account </button>
            </form>

            <div className="register-signin">
                <span>Already have an account?</span>
                <button type="button" onClick={onSignIn} > Sign In </button>
            </div>

        </AuthLayout>
    );
}
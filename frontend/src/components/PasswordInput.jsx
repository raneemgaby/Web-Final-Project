import { useState } from "react";
import "./PasswordInput.css";

export function PasswordInput({ label = "Password", name = "password", value, onChange, error, placeholder = "Enter your password", autoComplete = "current-password" }) {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    return (
        <div className="password-field">

            <label htmlFor={name}> {label} </label>

            <div className="password-input-wrapper">
                <input id={name} type={isPasswordVisible ? "text" : "password"} name={name} value={value} onChange={onChange} placeholder={placeholder} autoComplete={autoComplete} className={error ? "invalid-input" : ""} aria-invalid={Boolean(error)} required />
                <button type="button" className="password-toggle" onClick={() => setIsPasswordVisible(previous => !previous)} aria-label={isPasswordVisible ? "Hide password" : "Show password"} > {isPasswordVisible ? "Hide" : "Show"} </button>
            </div>

            {error && ( <span className="password-error"> {error} </span> )}

        </div>
    );
}
export function validateLogin(loginData) {
    const errors = {};

    const identifier = loginData.identifier.trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const passengerIdPattern = /^PAX-\d{6}$/i;

    if (!identifier) {
        errors.identifier = "Passenger ID or email is required.";

    } else if ( !emailPattern.test(identifier) && !passengerIdPattern.test(identifier) ) {
        errors.identifier = "Enter a valid Passenger ID or email.";
    }

    if (!loginData.password) { //When the user clicks Sign-In without entering a password
        errors.password = "Password is required.";
    }

    return errors;
}
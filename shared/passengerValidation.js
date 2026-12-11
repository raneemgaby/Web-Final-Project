import { personalFields, parseValidDate, validatePersonalField } from "./commonValidation.js";

export const requiredFields = [ ...personalFields, "passportNumber", "PassengerExpireDate" ];

const passportPattern = /^[A-Za-z0-9]{5,20}$/;

export function validateField( fieldName, rawValue, minimumPassportExpiry = null ) {
  if (personalFields.includes(fieldName)) {
    return validatePersonalField(fieldName, rawValue);
  }

  if ( typeof rawValue !== "string" || rawValue.trim() === "" ) {
    return "This field is required.";
  }

  const value = rawValue.trim();
  const today = new Date();

  today.setHours(0, 0, 0, 0);

  switch (fieldName) {
    case "passportNumber":
      return !passportPattern.test(value) ? "Passport number is incomplete or invalid." : "";

    case "PassengerExpireDate": {
      const expiryDate = parseValidDate(value);

      if (!expiryDate) {
        return "Please enter a valid passport expiry date.";
      }
      if (expiryDate < today) {
        return "Passport has expired.";
      }
      if ( minimumPassportExpiry && expiryDate < minimumPassportExpiry ) {
        return "Passport must remain valid until the end of your booked trip.";
      }
      return "";
    }
    default:
      return "";
  }
}

export function isPassengerValid( passenger, minimumPassportExpiry = null ) {
  if ( !passenger || typeof passenger !== "object" || Array.isArray(passenger) ) {
    return false;
  }
  return requiredFields.every( (field) => validateField( field, passenger[field], minimumPassportExpiry ) === "" );
}
import "./PassengerCard.css";
import { validateField } from "../../../shared/passengerValidation.js";
import { nationalities } from "../../../shared/nationalities.js";
import { getPassengerIdentityType } from "../utils/passengerUtils.js";
import { toDateInputValue, fromDateInputValue } from "../../../shared/dateUtils.js";
import { DatePicker } from "./DatePicker.jsx";


export function PassengerCard({passenger,onPassengerChange,isAccountHolder,onAccountHolderChange,passengerNumber,signedInUser,submitAttempted,serverFieldError,minimumPassportExpiry}) { //Displays and updates an individual passenger's form
    const updatePassengerField= (name,value)=> { onPassengerChange({...passenger,[name]:value},name); };
    const handleChange = (event)=> { const { name,value }= event.target; const formattedValue= name==="passportNumber" ? value.toUpperCase() : value;
        updatePassengerField(name, formattedValue); };
    const handleCalendarChange= (fieldName,value) => { updatePassengerField(fieldName,fromDateInputValue(value)); };
    const today = new Date();
    
    today.setHours(0, 0, 0, 0);
    const earliestExpiryDate = minimumPassportExpiry && minimumPassportExpiry > today ? minimumPassportExpiry : today;
    const earliestBirthDate = new Date(1900, 0, 1);
    const latestExpiryDate = new Date(today.getFullYear() + 20, 11, 31);
    
    
    function isFieldEmpty(fieldName){ //checks whether a required field is emptya fter the user attempts to continue
    return (submitAttempted && !(passenger[fieldName] ?? "").trim())
    }
    function getServerFieldError(fieldName) {
        if (serverFieldError?.missingFields?.includes(fieldName)) {
            return "This field is required by the server.";
        }
        if (serverFieldError?.invalidFields?.includes(fieldName)) {
            return "Please enter a valid value. Rejected by the server.";
        }
        return "";
    }
    function getFieldError(fieldName) {
        if (!submitAttempted) {return "";}
        const value = (passenger[fieldName] ?? "").trim();
        if (value === "") {return "";}
        const backendError = getServerFieldError(fieldName);
        if (backendError) {return backendError;}
        return validateField(fieldName, passenger[fieldName],minimumPassportExpiry);
    }
    return (
        <section className="passenger-card">
            <h2>Passenger {passengerNumber}.{" "} {passenger.passengerType?? getPassengerIdentityType(passenger.DateOfBirth)}</h2>
            {passengerNumber===1 && signedInUser && (
                <>
                    <fieldset className="account-holder-question" aria-labelledby="account-holder-question-title" >
                        <p id="account-holder-question-title"> Is this ticket for the signed-in account holder {" "} ({signedInUser.FirstName ?? signedInUser.firstName} {" "} {signedInUser.lastName ?? signedInUser.LastName})? </p>
                            <div className="account-holder-options">
                                <button type="button" aria-pressed={isAccountHolder === true} onClick={() => onAccountHolderChange(true)} > Yes </button>
                                <button type="button" aria-pressed={isAccountHolder === false} onClick={() => onAccountHolderChange(false)} > No </button>
                            </div>
                    </fieldset>
                    {isAccountHolder===true && (<p className="autofill-message">Available account details were filled in automatically. Please complete any missing information.</p>)}
                </>
            )}
            <label>
                Title
                <select name="title" value={passenger.title ?? ""} onChange={handleChange} className={isFieldEmpty("title") || getFieldError("title")? "invalid-input": ""}required>
                    <option value="">Select title</option>
                    <option value="Mr">Mr</option>
                    <option value="Mrs">Mrs</option>
                    <option value="Ms">Ms</option>
                    <option value="Miss">Miss</option>
                    <option value="Dr">Dr</option>
                </select>
                {isFieldEmpty("title") && (<span className="field-error">Title is required.</span>)}
                {getFieldError("title") && (<span className="field-error">{getFieldError("title")}</span>)}
            </label>

            <label>
                Gender
                <select name="Gender" value={passenger.Gender ?? ""} onChange={handleChange} className={isFieldEmpty("Gender") || getFieldError("Gender")? "invalid-input": ""}required>
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                </select>
                {isFieldEmpty("Gender") && (<span className="field-error">Gender is required.</span>)}
                {getFieldError("Gender") && (<span className="field-error">{getFieldError("Gender")}</span>)}
            </label>

            <label>
                First name
                <input name="FirstName" value={passenger.FirstName ?? ""} onChange={handleChange} className={isFieldEmpty("FirstName") || getFieldError("FirstName")?  "invalid-input": ""}required/>
                {isFieldEmpty("FirstName") && (<span className="field-error">First name is required.</span>)}
                {getFieldError("FirstName") && (<span className="field-error">{getFieldError("FirstName")}</span>)}
            </label>

            <label>
                Last name
                <input name="lastName" value={passenger.lastName ?? ""} onChange={handleChange} className={isFieldEmpty("lastName") || getFieldError("lastName")? "invalid-input": ""}required/>
                {isFieldEmpty("lastName") && (<span className="field-error">Last name is required.</span>)}
                {getFieldError("lastName") && (<span className="field-error">{getFieldError("lastName")}</span>)}
            </label>

           <div className="passenger-date-field">
                <span>Date of birth</span>
                <DatePicker value={toDateInputValue(passenger.DateOfBirth)} onChange={(value) => handleCalendarChange("DateOfBirth", value)} placeholder="Select date of birth" minDate={earliestBirthDate} maxDate={today} error={isFieldEmpty("DateOfBirth") || getFieldError("DateOfBirth")} />
                {isFieldEmpty("DateOfBirth") && ( <span className="field-error">Date of birth is required.</span> )}
                {getFieldError("DateOfBirth") && ( <span className="field-error">{getFieldError("DateOfBirth")}</span> )}
            </div>

            <label>
                Nationality
                <select name="Nationality" value={passenger.Nationality ?? ""} onChange={handleChange} className={isFieldEmpty("Nationality") ||getFieldError("Nationality")? "invalid-input": ""}required>
                <option value="">Select nationality</option>
                {nationalities.map((nationality)=> ( <option key={nationality} value={nationality}>{nationality}</option>))}
                </select>
                {isFieldEmpty("Nationality") && (<span className="field-error">Nationality is required.</span>)}
                {getFieldError("Nationality") && (<span className="field-error">{getFieldError("Nationality")}</span>)}
            </label>

            <label>
                Passport number
                <input name="passportNumber" value={passenger.passportNumber ?? ""} onChange={handleChange} className={isFieldEmpty("passportNumber")||getFieldError("passportNumber")? "invalid-input": ""}minLength={5} maxLength={20}required/>
                {isFieldEmpty("passportNumber") && (<span className="field-error">Passport number is required.</span>)}
                {getFieldError("passportNumber") && (<span className="field-error">{getFieldError("passportNumber")}</span>)}
            </label>

           <div className="passenger-date-field">
                <span>Passport expiry date</span>
                <DatePicker
                    value={toDateInputValue(passenger.PassengerExpireDate)}
                    onChange={(value) => handleCalendarChange("PassengerExpireDate", value) }
                    placeholder="Select passport expiry date"
                    minDate={earliestExpiryDate}
                    maxDate={latestExpiryDate}
                    error={ isFieldEmpty("PassengerExpireDate") || getFieldError("PassengerExpireDate") }
                />
                {isFieldEmpty("PassengerExpireDate") && ( <span className="field-error"> Passport expiry date is required. </span> )}
                {getFieldError("PassengerExpireDate") && ( <span className="field-error"> {getFieldError("PassengerExpireDate")} </span> )}
            </div>

            <label>
                Email
                <input type="email" name="email" value={passenger.email ?? ""} onChange={handleChange} className={isFieldEmpty("email")||getFieldError("email")? "invalid-input": ""}required/>
                {isFieldEmpty("email") && (<span className="field-error">Email is required.</span>)}
                {getFieldError("email") && (<span className="field-error">{getFieldError("email")}</span>)}
            </label>

            <label>
                Phone number
                <input type="tel" name="phone" value={passenger.phone ?? ""} onChange={handleChange} className={isFieldEmpty("phone")||getFieldError("phone")? "invalid-input": ""}required/>
                {isFieldEmpty("phone") && (<span className="field-error">Phone number is required.</span>)}
                {getFieldError("phone") && (<span className="field-error">{getFieldError("phone")}</span>)}
            </label>
        </section>
    );
}

import { useState } from "react";
import { format, parse, isValid } from "date-fns"; //external JS library for working with dates
import { RiCalendarLine } from "@remixicon/react";
import { Calendar } from "./Calendar";
import "./DatePicker.css";

export function DatePicker({ value = "", onChange, placeholder = "DD/MM/YYYY", minDate, maxDate, error ,id,calendarClassName = " "}) {
  const [isOpen, setIsOpen] = useState(false); //controls whether the calendar popup is visible
  const [draft, setDraft] = useState(null); //stores the temporary text that the customer is typing
  const parsedDate = parse(value, "yyyy-MM-dd", new Date());
  const selectedDate = isValid(parsedDate) ? parsedDate : undefined;
  const inputValue = draft ?? ( selectedDate ? format(selectedDate, "dd/MM/yyyy") : "" );

  function isAllowedDate(date) {
    if (!isValid(date)) {
      return false;
    }
    if (minDate && date < minDate) {
      return false;
    }
    if (maxDate && date > maxDate) {
      return false;
    }
    return true;
  }

  function handleInputChange(event) {
    const digits = event.target.value.replace(/\D/g, "").slice(0, 8);
    let formattedDate = digits.slice(0, 2);

    if (digits.length > 2) {
      formattedDate += "/" + digits.slice(2, 4);
    }
    if (digits.length > 4) {
      formattedDate += "/" + digits.slice(4, 8);
    }
    setDraft(formattedDate);
    if (digits.length === 8) {
      const date = parse(formattedDate, "dd/MM/yyyy", new Date());
      if (isAllowedDate(date)) {
        onChange(format(date, "yyyy-MM-dd"));
        setDraft(null);
        return;
      }
    }
    onChange("");
  }

  function handleSelect(date) {
    if (!date || !isAllowedDate(date)) {
      return;
    }
    onChange(format(date, "yyyy-MM-dd"));
    setDraft(null);
    setIsOpen(false);
  }

  const manualError= draft!==null && draft!=="" && !value;

  return (
    <div className="date-picker">
      <div className={`date-picker-field ${ error || manualError ? "date-picker-invalid" : "" }`} >
        <input
          type="text"
          inputMode="numeric"
          value={inputValue}
          onChange={handleInputChange}
          placeholder="DD/MM/YYYY"
          id={id}
          aria-label={placeholder}
          aria-invalid={Boolean(error || manualError)}
          maxLength={10}
          className="date-picker-input"
        />
        <button type="button" className="date-picker-toggle" onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen} aria-label="Open calendar" >
          <RiCalendarLine size={20} />
        </button>
      </div>

      {manualError && ( <span className="date-picker-error"> Enter a valid date within the allowed range. </span> )}

      {isOpen && (
        <div className="date-picker-popup">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleSelect}
            defaultMonth={selectedDate || new Date()}
            enableYearNavigation={true}
            startMonth={minDate}
            className={calendarClassName}
            endMonth={maxDate}
            disabled={[...(minDate? [{ before: minDate }]: []),...(maxDate? [{ after: maxDate }] : []) ]}
          />
        </div>
      )}
    </div>
  );
}
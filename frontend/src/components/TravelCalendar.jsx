import { Calendar } from "./Calendar";
import { format, parseISO, startOfDay } from "date-fns";
import "./TravelCalendar.css";

function TravelCalendar({
  onDateSelect,
  minDate = "",
  value = ""
}) {
  const today = startOfDay(new Date());

  const minimumDate = minDate
    ? parseISO(minDate)
    : today;

  const earliestDate = minimumDate > today
    ? minimumDate
    : today;

  const selectedDate = value
    ? parseISO(value)
    : undefined;

  function handleSelect(date) {
    if (date && date >= earliestDate) {
      onDateSelect(format(date, "yyyy-MM-dd"));
    }
  }

  return (
    <Calendar
      mode="single"
      selected={selectedDate}
      onSelect={handleSelect}
      defaultMonth={selectedDate || earliestDate}
      startMonth={earliestDate}
      disabled={{ before: earliestDate }}
      enableYearNavigation={true}
      className="home-travel-calendar"
      required
    />
  );
}

export default TravelCalendar;
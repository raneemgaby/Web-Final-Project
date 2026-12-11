import { useState } from "react";
import "./TravelCalendar.css";

function Calendar({ onDateSelect, minDate = "", value = "" }) {

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const minimumDate = minDate
        ? new Date(`${minDate}T00:00:00`)
        : today;

    const earliestDate = minimumDate > today
        ? minimumDate
        : today;

    const initialDate = value
        ? new Date(`${value}T00:00:00`)
        : earliestDate;

    const [currentDate, setCurrentDate] = useState(initialDate);

    const [selectedDate, setSelectedDate] = useState(
        value ? initialDate.toDateString() : null
    );

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const monthName = currentDate.toLocaleString("en-US", {
        month: "long"
    });

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const isMinimumMonth =
        year === earliestDate.getFullYear() &&
        month === earliestDate.getMonth();

    function previousMonth() {
        if (!isMinimumMonth) {
            setCurrentDate(new Date(year, month - 1, 1));
        }
    }

    function nextMonth() {
        setCurrentDate(new Date(year, month + 1, 1));
    }

    function handleDateSelect(day) {
        const date = new Date(year, month, day);

        if (date < earliestDate) {
            return;
        }

        setSelectedDate(date.toDateString());

        const formattedMonth = String(month + 1).padStart(2, "0");
        const formattedDay = String(day).padStart(2, "0");

        const formattedDate =
            `${year}-${formattedMonth}-${formattedDay}`;

        onDateSelect(formattedDate);
    }

    const days = [];

    for (let i = 0; i < firstDay; i++) {
        days.push(null);
    }

    for (let day = 1; day <= totalDays; day++) {
        days.push(day);
    }

    return (
        <section className="calendar">

            <div className="calendar-header">

                <button
                    type="button"
                    onClick={previousMonth}
                    disabled={isMinimumMonth}
                >
                    ❮
                </button>

                <h2>{monthName} {year}</h2>

                <button
                    type="button"
                    onClick={nextMonth}
                >
                    ❯
                </button>

            </div>

            <div className="calendar-grid">

                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                    <span
                        className="calendar-weekday"
                        key={day}
                    >
                        {day}
                    </span>
                ))}

                {days.map((day, index) => {

                    if (day === null) {
                        return <div key={index}></div>;
                    }

                    const date = new Date(year, month, day);
                    const dateText = date.toDateString();
                    const isUnavailable = date < earliestDate;

                    return (
                        <button
                            type="button"
                            key={index}
                            className={
                                selectedDate === dateText
                                    ? "calendar-day selected"
                                    : "calendar-day"
                            }
                            disabled={isUnavailable}
                            onClick={() => handleDateSelect(day)}
                        >
                            {day}
                        </button>
                    );
                })}

            </div>

            {selectedDate && (
                <p className="calendar-selection">
                    Selected date: {selectedDate}
                </p>
            )}

        </section>
    );
}

export default Calendar;
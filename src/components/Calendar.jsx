import { useState } from "react";
import "./Calendar.css";

function Calendar({ onDateSelect }) {

    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(null);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const monthName = currentDate.toLocaleString("en-US", {
        month: "long"
    });

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const isCurrentMonth =
        year === today.getFullYear() &&
        month === today.getMonth();

    function previousMonth() {
        if (!isCurrentMonth) {
            setCurrentDate(new Date(year, month - 1, 1));
        }
    }

    function nextMonth() {
        setCurrentDate(new Date(year, month + 1, 1));
    }

    function handleDateSelect(day) {
        const date = new Date(year, month, day);

        if (date < today) {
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
                    disabled={isCurrentMonth}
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
                    const isPastDate = date < today;

                    return (
                        <button
                            type="button"
                            key={index}
                            className={
                                selectedDate === dateText
                                    ? "calendar-day selected"
                                    : "calendar-day"
                            }
                            disabled={isPastDate}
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
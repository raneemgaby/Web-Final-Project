import { useState } from "react";
import "./Calendar.css";

function Calendar({ onDateSelect }) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(null);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const monthName = currentDate.toLocaleString("en-US", {
        month: "long"
    });

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    function previousMonth() {
        setCurrentDate(new Date(year, month - 1, 1));
    }

    function nextMonth() {
        setCurrentDate(new Date(year, month + 1, 1));
    }

    function handleDateSelect(day) {
        const date = new Date(year, month, day);

        setSelectedDate(date.toDateString());

        const formattedMonth = String(month + 1).padStart(2, "0");
        const formattedDay = String(day).padStart(2, "0");

        const formattedDate = `${year}-${formattedMonth}-${formattedDay}`;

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

                <button type="button" onClick={previousMonth}>
                    ❮
                </button>

                <h2>{monthName} {year}</h2>

                <button type="button" onClick={nextMonth}>
                    ❯
                </button>

            </div>

            <div className="calendar-grid">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                    <span className="calendar-weekday" key={day}>
                        {day}
                    </span>
                ))}

                {days.map((day, index) => {
                    const date = new Date(year, month, day);
                    const dateText = date.toDateString();

                    return day === null ? (
                        <div key={index}></div>
                    ) : (
                        <button
                            type="button"
                            key={index}
                            className={
                                selectedDate === dateText
                                    ? "calendar-day selected"
                                    : "calendar-day"
                            }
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
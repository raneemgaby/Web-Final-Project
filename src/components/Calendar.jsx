import { DayPicker } from "react-day-picker";
import { RiArrowLeftSLine, RiArrowRightSLine, RiArrowDownSLine } from "@remixicon/react";
import "react-day-picker/style.css";

export function Calendar({ mode = "single", weekStartsOn = 1, numberOfMonths = 1, enableYearNavigation = false, className = "", ...props }) {
  return (
    <DayPicker
      mode={mode}
      weekStartsOn={weekStartsOn}
      numberOfMonths={numberOfMonths}
      showOutsideDays={numberOfMonths === 1}
      captionLayout={enableYearNavigation ? "dropdown" : "label"}
      className={`cloud-calendar rounded-xl border border-gray-200 bg-white p-3 ${className}`}
      classNames={{
        day_button: "rdp-day_button rounded-md hover:bg-blue-100",
        selected: "rdp-selected bg-blue-100 rounded-md",
        today: "rdp-today font-bold",
        disabled: "rdp-disabled opacity-40",
        outside: "rdp-outside text-gray-400"
      }}
      components={{
        Chevron: ({ orientation, className, size }) => {
          const Icon = orientation === "left" ? RiArrowLeftSLine : orientation === "right" ? RiArrowRightSLine : RiArrowDownSLine;
          return ( <Icon className={className} size={size || 20} aria-hidden="true" /> );
        }
      }}
      {...props}
    />
  );
}
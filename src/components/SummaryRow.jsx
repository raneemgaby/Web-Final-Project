import "./SummaryRow.css";

export function SummaryRow({ label, value, className = "", valueClassName = "", boldLabel = false }) {
    return (
        <div className={`summary-row ${className}`}>
            {boldLabel ? <strong>{label}</strong> : <span>{label}</span>}

            <strong className={valueClassName}> {value} </strong>
        </div>
    );
}
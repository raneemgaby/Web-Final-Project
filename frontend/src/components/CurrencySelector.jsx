function CurrencySelector({
  selectedCurrency,
  onCurrencyChange
}) {
  const currencies = ["TL", "USD", "EURO"];
  return (
    <div className="currency-selector">

      <span className="currency-title">
        Currency:
      </span>

      <div className="currency-options">

        {currencies.map((currency) => (
          <button
            key={currency}
            type="button"
            aria-pressed={selectedCurrency === currency}
            className={
              selectedCurrency === currency
                ? "currency-button active"
                : "currency-button"
            }
            onClick={() => onCurrencyChange(currency)}
          >
            {currency}
          </button>
        ))}

      </div>

    </div>
  );
}

export default CurrencySelector;

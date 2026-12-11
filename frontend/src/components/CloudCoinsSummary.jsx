import "./CloudCoinsSummary.css";
import { SummaryRow } from "./SummaryRow.jsx";

export function CloudCoinsSummary({ paymentResult }) {

    if (!paymentResult || paymentResult.updatedCoinBalance == null) {
        return null;
    }

    return (
        <section className="cloud-coins-summary">
            <h2>Cloud Coins</h2>
            <SummaryRow className="cloud-coins-row" label="Coins redeemed" value={ paymentResult.redeemedCoins > 0 ? `-${paymentResult.redeemedCoins}` : "0" } />
            <SummaryRow className="cloud-coins-row" label="Coins earned" value={`+${paymentResult.earnedCoins}`} valueClassName="cloud-coins-earned" />
            <hr />
            <SummaryRow className="cloud-coins-row" label="Current balance" value={`${paymentResult.updatedCoinBalance} Coins`} valueClassName="cloud-coins-balance" />
        </section>
    );
}
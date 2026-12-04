import "./CloudCoinsSummary.css";

export function CloudCoinsSummary({ paymentResult }) {

    if (!paymentResult || paymentResult.updatedCoinBalance == null) {
        return null;
    }

    return (
        <section className="cloud-coins-summary">
            <h2>Cloud Coins</h2>

            <div className="cloud-coins-row">
                <span>Coins redeemed</span>
                <strong> {paymentResult.redeemedCoins > 0 ? `-${paymentResult.redeemedCoins}` : "0"} </strong>
            </div>

            <div className="cloud-coins-row">
                <span>Coins earned</span>
                <strong className="cloud-coins-earned"> +{paymentResult.earnedCoins} </strong>
            </div>

            <hr />

            <div className="cloud-coins-row">
                <span>Current balance</span>
                <strong className="cloud-coins-balance"> {paymentResult.updatedCoinBalance} Coins </strong>
            </div>
        </section>
    );
}
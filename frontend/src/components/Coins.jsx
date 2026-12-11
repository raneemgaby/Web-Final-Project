import "./Coins.css";

function Coins({ coinBalance = 0 }) {
  const requiredCoins = 100;
  const parsedBalance = Number(coinBalance);

  const balance = Number.isFinite(parsedBalance)
    ? Math.max(0, parsedBalance)
    : 0;

  const progress = Math.min(
    (balance / requiredCoins) * 100,
    100
  );

  const canUseDiscount = balance >= requiredCoins;

  const remainingCoins = Math.max(
    0,
    requiredCoins - balance
  );

  return (
    <section className="coins-card">
      <h2>My Coins</h2>

      <div className="coins-header">
        <p className="coins-balance">
          {balance} coins
        </p>

        {canUseDiscount && (
          <span className="discount-status">
            10% discount available
          </span>
        )}
      </div>

      <progress
        className="coins-progress"
        value={progress}
        max={100}
        aria-label="Progress towards coin discount"
      />

      <p>
        Earn 5 coins for every ticket.
        At 100 coins you can use a 10% discount.
      </p>

      {!canUseDiscount && (
        <p className="remaining-coins">
          You need {remainingCoins} more coins to use the discount.
        </p>
      )}
    </section>
  );
}

export default Coins;
export function getAccount(req, res) {
    const { accountId } = req.params;
    const account = req.account;
    if (account.id !== accountId) {
        return res.status(403).json({ message: "You cannot access another customer's account." });
    }

    return res.status(200).json({
        id: account.id,
        firstName: account.firstName,
        lastName: account.lastName,
        coinBalance: account.coinBalance
    });
}
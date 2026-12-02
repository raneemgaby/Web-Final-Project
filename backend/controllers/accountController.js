import { findAccountById } from "../data/mockAccounts.js";

export function getAccount(req, res) {
    const { accountId } = req.params;
    const account = findAccountById(accountId);
    if (!account) {
        return res.status(404).json({message: "Account not found"});
    }

    return res.status(200).json({id: account.id,firstName: account.firstName,lastName: account.lastName,coinBalance: account.coinBalance});
}
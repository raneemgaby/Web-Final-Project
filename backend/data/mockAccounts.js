export const mockAccounts = [
    {id: "USER-001",
        firstName: "Alex",
        lastName: "Morgan",
        coinBalance: 100
    },
    {id: "USER-002",
        firstName: "Sarah",
        lastName: "Smith",
        coinBalance: 50
    }
];

export function findAccountById(accountId) {
    return mockAccounts.find(account=> account.id === accountId);
}
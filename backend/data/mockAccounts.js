import { randomInt, randomUUID } from "node:crypto";

export const mockAccounts = [
    {id: "USER-001", firstName: "Alex", lastName: "Morgan", coinBalance: 100 },
    {id: "USER-002", firstName: "Sarah", lastName: "Smith", coinBalance: 50 }];

export function findAccountById(accountId) {
    return mockAccounts.find( account => account.id === accountId );
}

export function findAccountByEmail(email) {
    return mockAccounts.find( account => account.email?.toLowerCase() === email.toLowerCase() );
}

export function findAccountByPassengerId(passengerId) {
    return mockAccounts.find( account => account.passengerId?.toUpperCase() === passengerId.toUpperCase() );
}

function generatePassengerId() {
    let passengerId;
    do {passengerId = `PAX-${randomInt(100000, 1000000)}`;} while (findAccountByPassengerId(passengerId));
    return passengerId;
}

export function createAccount(accountData) {
    if (findAccountByEmail(accountData.email)) {
        return null;
    }

    const account = {
        id: randomUUID(),
        passengerId: generatePassengerId(),
        title: accountData.title,
        Gender: accountData.Gender,
        firstName: accountData.firstName,
        lastName: accountData.lastName,
        DateOfBirth: accountData.DateOfBirth,
        Nationality: accountData.Nationality,
        email: accountData.email,
        phone: accountData.phone,
        passwordHash: accountData.passwordHash,
        acceptedTerms: true,
        coinBalance: 0,
        createdAt: new Date().toISOString()
    };

    mockAccounts.push(account);
    return account;
}
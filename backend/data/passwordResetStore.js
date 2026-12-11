const passwordResetRequests = new Map();

export function savePasswordResetRequest(accountId, request) {
    passwordResetRequests.set(accountId, request);
}

export function findPasswordResetRequest(accountId) { //retrieves requests
    const request = passwordResetRequests.get(accountId);

    if (!request) {
        return null;
    }
    if (Date.now() >= request.expiresAt) {
        passwordResetRequests.delete(accountId);
        return null;
    }
    return request;
}

export function deletePasswordResetRequest(accountId) { //delete requests
    passwordResetRequests.delete(accountId);
}

export function removeExpiredPasswordResetRequests() {
    const now = Date.now();

    for (const [accountId, request] of passwordResetRequests) {
        if (now >= request.expiresAt) {
            passwordResetRequests.delete(accountId);
        }
    }
}
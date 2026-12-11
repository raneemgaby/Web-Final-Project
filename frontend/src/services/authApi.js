const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

async function authRequest(endpoint, method = "GET", body) {
    const response = await fetch(
        `${API_BASE_URL}/api/auth${endpoint}`,
        {method,credentials:"include", ...( body!==undefined ?{ headers:{"Content-Type":"application/json"},body:JSON.stringify(body) } : {}) }
    );
    const data = await response.json();
    return { ok: response.ok, status: response.status, data }; }

export function registerAccount(accountData) {
    return authRequest("/register", "POST", accountData);
}

export function loginAccount(loginData) {
    return authRequest("/login", "POST", loginData);
}

export function getCurrentAccount() {
    return authRequest("/me");
}

export function logoutAccount() {
    return authRequest("/logout", "POST");
}

export function requestPasswordReset(email) {
    return authRequest("/forgot-password", "POST",{email});
}

export function verifyRecoveryCode(email, code) {
    return authRequest("/verify-code", "POST",{email,code} );
}

export function resetPassword(email, resetToken, passwordData) {
    return authRequest("/reset-password", "POST", {email,resetToken,password:passwordData.password,confirmPassword:passwordData.confirmPassword});
}
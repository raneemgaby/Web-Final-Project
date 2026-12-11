const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function getAccount(accountId) {
    const response = await fetch( `${API_BASE_URL}/api/accounts/${encodeURIComponent(accountId)}`, { credentials: "include" } );

    const data = await response.json();

    return { ok: response.ok, status: response.status, data };
}
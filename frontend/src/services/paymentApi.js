const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function submitPayment(paymentData) {
    const response = await fetch( `${API_BASE_URL}/api/payments`, {method: "POST", credentials: "include", headers:{"Content-Type": "application/json"}, body: JSON.stringify(paymentData)} );

    const data = await response.json();

    return { ok: response.ok, status: response.status, data };
}
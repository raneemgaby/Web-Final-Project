const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function submitPassengerInformation(passengers) {
    if (!API_BASE_URL?.trim()) {
        throw new Error("Passenger API URL is not configured.");
    }
    const API_URL =`${API_BASE_URL.replace(/\/+$/, "")}/api/passengers`;

    const response = await fetch(API_URL,{
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({passengers: passengers})
    });

    const data = await response.json();

    return {ok: response.ok,status: response.status,data: data};
}

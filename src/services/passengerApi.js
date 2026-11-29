const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_URL = `${API_BASE_URL}/api/passengers`;

export async function submitPassengerInformation(passengers) {
    const response = await fetch(API_URL,{
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({passengers: passengers})
    });

    const data = await response.json();

    return {ok: response.ok,status: response.status,data: data};
}


const API_URL = "http://localhost:3000/api";

// Servicio centralizado para las peticiones HTTP del ERP.
async function apiFetch(endpoint, options = {}) {
    const token = sessionStorage.getItem("erp_token");

    const headers = {
        ...options.headers,
    };

    // Agregar formato JSON cuando se envía información.
    if (options.body) {
        headers["Content-Type"] = "application/json";
    }

    // Adjuntar el token de autenticación.
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const error = new Error(
            data?.mensaje || "Ocurrió un error en la solicitud."
        );

        error.status = response.status;
        throw error;
    }

    return data;
}

export default apiFetch;

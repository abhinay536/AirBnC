const API_HOST = process.env.NEXT_PUBLIC_API_HOST || "http://localhost:8000";

async function parseResponse(response: Response) {
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
        const detail = data?.detail ?? data?.non_field_errors ?? data;
        const message = Array.isArray(detail)
            ? detail.join(", ")
            : typeof detail === "object" && detail !== null
                ? Object.values(detail).flat().join(", ")
                : detail;

        throw new Error(message || `Request failed with status ${response.status}`);
    }

    return data;
}

const apiService = {
    get: async function (url: string): Promise<any> {
        const response = await fetch(`${API_HOST}${url}`, {
            method: "GET",
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            }
        });

        return parseResponse(response);
    },

    post: async function (url: string, data: any): Promise<any> {
        const response = await fetch(`${API_HOST}${url}`, {
            method: "POST",
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        return parseResponse(response);
    },

    put: async function (url: string, data: any): Promise<any> {
        const response = await fetch(`${API_HOST}${url}`, {
            method: "PUT",
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        return parseResponse(response);
    },

    delete: async function (url: string): Promise<any> {
        const response = await fetch(`${API_HOST}${url}`, {
            method: "DELETE",
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            }
        });

        return parseResponse(response);
    }
};

export default apiService;

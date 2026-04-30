export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

/**
 * A handy wrapper around `fetch` that automatically constructs URLs and handles basic error throwing.
 * Injects the Bearer token if it exists in localStorage.
 */
export async function fetchApi(endpoint: string, options: RequestInit = {}) {
    const token = typeof window !== 'undefined' ? localStorage.getItem("token") : null;

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { "Authorization": `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "API request failed");
    }

    return response.json();
}

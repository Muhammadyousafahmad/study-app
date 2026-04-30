import { fetchApi } from "../client";

export const authApi = {
    login: async (email: string, password: string) => {
        return fetchApi("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });
    },

    register: async (name: string, email: string, password: string) => {
        return fetchApi("/auth/register", {
            method: "POST",
            body: JSON.stringify({ name, email, password }),
        });
    },

    getMe: async () => {
        return fetchApi("/auth/me");
    },
};

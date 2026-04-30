import { fetchApi } from "./client";

export interface Subject {
    id: string;
    name: string;
    color: string;
    icon: string;
    totalMinutes?: number;
    sessionCount?: number;
}

export const subjectsApi = {
    create: (name: string, color?: string, icon?: string) =>
        fetchApi("/subjects", {
            method: "POST",
            body: JSON.stringify({ name, color, icon })
        }),

    findAll: (): Promise<Subject[]> => fetchApi("/subjects"),

    getStats: (): Promise<Subject[]> => fetchApi("/subjects/stats"),

    delete: (id: string) => fetchApi(`/subjects/${id}`, { method: "DELETE" }),
};

import { fetchApi } from "./client";

export interface Goal {
    id: string;
    userId: string;
    type: "daily" | "weekly";
    targetMin: number;
    achievedMin: number;
    isCompleted: boolean;
    subjectId?: string;
    subject?: { name: string; color: string };
    date: string;
    createdAt: string;
    progress?: number;
}

export interface GoalSummary {
    daily: Goal[];
    weekly: Goal[];
    todayMinutes: number;
    weekMinutes: number;
    totalCompleted: number;
    totalGoals: number;
}

export const goalsApi = {
    create: (type: string, targetMin: number, subjectId?: string) =>
        fetchApi("/goals", {
            method: "POST",
            body: JSON.stringify({ type, targetMin, subjectId }),
        }),

    findAll: (): Promise<Goal[]> => fetchApi("/goals"),

    getSummary: (): Promise<GoalSummary> => fetchApi("/goals/summary"),

    getHistory: (): Promise<Goal[]> => fetchApi("/goals/history"),

    update: (id: string, targetMin: number) =>
        fetchApi(`/goals/${id}`, {
            method: "PUT",
            body: JSON.stringify({ targetMin }),
        }),

    delete: (id: string) =>
        fetchApi(`/goals/${id}`, { method: "DELETE" }),
};

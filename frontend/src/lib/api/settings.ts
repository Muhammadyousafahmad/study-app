import { fetchApi } from "@/lib/api/client";

export interface UserProfile {
    id: string;
    name: string;
    email: string;
    createdAt: string;
    profile: {
        dailyGoalMin: number;
        weeklyGoalMin: number;
        timezone: string;
        avatar: string | null;
    };
}

export const settingsApi = {
    getFullProfile: (): Promise<UserProfile> =>
        fetchApi("/auth/profile"),

    updateProfile: (data: { name?: string; email?: string }) =>
        fetchApi("/auth/profile", {
            method: "PUT",
            body: JSON.stringify(data),
        }),

    changePassword: (currentPassword: string, newPassword: string) =>
        fetchApi("/auth/password", {
            method: "PUT",
            body: JSON.stringify({ currentPassword, newPassword }),
        }),

    updatePreferences: (data: { dailyGoalMin?: number; weeklyGoalMin?: number; timezone?: string }) =>
        fetchApi("/auth/preferences", {
            method: "PUT",
            body: JSON.stringify(data),
        }),

    deleteAccount: (password: string) =>
        fetchApi("/auth/account", {
            method: "DELETE",
            body: JSON.stringify({ password }),
        }),
};

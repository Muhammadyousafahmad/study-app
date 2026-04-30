import { fetchApi } from "@/lib/api/client";

export interface StudySession {
    id: string;
    userId: string;
    startTime: string;
    endTime?: string;
    duration?: number;
    subjectId?: string;
}

export interface HistorySession extends StudySession {
    subject?: { name: string; color: string } | null;
    note?: string;
    status?: string;
}

export interface HistoryStats {
    totalSessions: number;
    totalMinutes: number;
    avgMinutes: number;
    longestSession: number;
    mostProductiveDay: string;
}

export interface HistoryResponse {
    sessions: HistorySession[];
    stats: HistoryStats;
}

export interface TodaySessionsResponse {
    sessions: StudySession[];
    totalMinutes: number;
    streak: number;
    subjectStats: { name: string, minutes: number, color: string }[];
}

export interface WeeklyStatsResponse {
    labels: string[];
    data: number[];
    subjectBreakdown: { name: string, minutes: number, color: string }[];
}

export const sessionsApi = {
    start: (subjectId?: string) =>
        fetchApi("/study-session/start", {
            method: "POST",
            body: subjectId ? JSON.stringify({ subjectId }) : undefined
        }),
    stop: (id: string) => fetchApi(`/study-session/stop/${id}`, { method: "POST" }),
    getToday: (): Promise<TodaySessionsResponse> => fetchApi("/study-session/today"),
    getWeekly: async () => {
        const data: WeeklyStatsResponse = await fetchApi("/study-session/weekly");
        return {
            chartData: data.labels.map((day, i) => ({
                day,
                minutes: data.data[i],
            })),
            subjectBreakdown: data.subjectBreakdown
        };
    },
    getHistory: (params?: { from?: string; to?: string; subjectId?: string }): Promise<HistoryResponse> => {
        const query = new URLSearchParams();
        if (params?.from) query.set("from", params.from);
        if (params?.to) query.set("to", params.to);
        if (params?.subjectId) query.set("subjectId", params.subjectId);
        const qs = query.toString();
        return fetchApi(`/study-session/history${qs ? `?${qs}` : ""}`);
    },
};

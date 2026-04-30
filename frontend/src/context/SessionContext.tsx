"use client";
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { sessionsApi, StudySession } from "@/lib/api/sessions";
import { subjectsApi, Subject } from "@/lib/api/subjects";
import { authApi } from "@/lib/api/auth/auth.api";

interface SessionContextType {
    activeSession: StudySession | null;
    elapsedTime: number;
    subjects: Subject[];
    selectedSubjectId: string | null;
    setSelectedSubjectId: (id: string | null) => void;
    userData: { name: string; email: string } | null;
    todayMinutes: number;
    streakCount: number;
    isLoading: boolean;
    subjectStats: { name: string, minutes: number, color: string }[];
    recentSessions: StudySession[];
    startSession: () => Promise<void>;
    stopSession: () => Promise<void>;
    addSubject: (name: string) => Promise<void>;
    deleteSubject: (id: string) => Promise<void>;
    refreshData: () => Promise<void>;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: React.ReactNode }) {
    const [activeSession, setActiveSession] = useState<StudySession | null>(null);
    const [elapsedTime, setElapsedTime] = useState(0);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
    const [userData, setUserData] = useState<{ name: string; email: string } | null>(null);
    const [todayMinutes, setTodayMinutes] = useState(0);
    const [streakCount, setStreakCount] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [subjectStats, setSubjectStats] = useState<{ name: string, minutes: number, color: string }[]>([]);
    const [recentSessions, setRecentSessions] = useState<StudySession[]>([]);

    const refreshData = useCallback(async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            setIsLoading(false);
            return;
        }

        try {
            const [sessionResponse, userResponse, subjectsResponse] = await Promise.all([
                sessionsApi.getToday(),
                authApi.getMe(),
                subjectsApi.findAll()
            ]);

            setTodayMinutes(sessionResponse.totalMinutes || 0);
            setStreakCount(sessionResponse.streak || 0);
            setUserData(userResponse);
            setSubjects(subjectsResponse);
            setSubjectStats(sessionResponse.subjectStats || []);
            setRecentSessions(sessionResponse.sessions || []);

            const active = sessionResponse.sessions.find((s: any) => !s.endTime);
            if (active) {
                setActiveSession(active);
                setSelectedSubjectId(active.subjectId || null);
                const start = new Date(active.startTime).getTime();
                setElapsedTime(Math.floor((Date.now() - start) / 1000));
            } else {
                setActiveSession(null);
                setElapsedTime(0);
            }
        } catch (error) {
            console.error("Context Data Fetch Error:", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshData();
    }, [refreshData]);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (activeSession) {
            interval = setInterval(() => {
                setElapsedTime(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [activeSession]);

    const startSession = async () => {
        try {
            const session = await sessionsApi.start(selectedSubjectId || undefined);
            setActiveSession(session);
            setElapsedTime(0);
        } catch (error) { console.error(error); }
    };

    const stopSession = async () => {
        if (!activeSession) return;
        try {
            await sessionsApi.stop(activeSession.id);
            setActiveSession(null);
            refreshData();
        } catch (error) { console.error(error); }
    };

    const addSubject = async (name: string) => {
        try {
            await subjectsApi.create(name);
            const updated = await subjectsApi.findAll();
            setSubjects(updated);
        } catch (error) { console.error(error); }
    };

    const deleteSubject = async (id: string) => {
        try {
            await subjectsApi.delete(id);
            if (selectedSubjectId === id) setSelectedSubjectId(null);
            const updated = await subjectsApi.findAll();
            setSubjects(updated);
        } catch (error) { console.error(error); }
    };

    return (
        <SessionContext.Provider value={{
            activeSession, elapsedTime, subjects, selectedSubjectId,
            setSelectedSubjectId, userData, todayMinutes, streakCount, isLoading,
            subjectStats, recentSessions, startSession, stopSession, addSubject, deleteSubject, refreshData
        }}>
            {children}
        </SessionContext.Provider>
    );
}

export const useSession = () => {
    const context = useContext(SessionContext);
    if (!context) throw new Error("useSession must be used within SessionProvider");
    return context;
};

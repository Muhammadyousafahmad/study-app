"use client";
import {
    Activity, Clock, Loader2,
    ChevronLeft, Database,
    TrendingUp, PieChart, Terminal
} from "lucide-react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useSession } from "@/context/SessionContext";
import SubjectAnalyticsCard from "./components/SubjectAnalyticsCard";
import WeeklyChart from "../dashboard/components/WeeklyChart";
import { useEffect, useState } from "react";
import { sessionsApi } from "@/lib/api/sessions";

export default function AnalyticsPage() {
    const router = useRouter();
    const { isLoading, refreshData } = useSession();
    const [subjectBreakdown, setSubjectBreakdown] = useState<{ name: string, minutes: number, color: string }[]>([]);
    const [weeklyChartData, setWeeklyChartData] = useState<{ day: string, minutes: number }[]>([]);

    useEffect(() => {
        sessionsApi.getWeekly().then(res => {
            setSubjectBreakdown(res.subjectBreakdown);
            setWeeklyChartData(res.chartData);
        });
        refreshData();
    }, [refreshData]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-white dark:bg-zinc-950 flex items-center justify-center">
                <Loader2 className="text-emerald-500 animate-spin" size={32} />
            </div>
        );
    }

    const totalMinutes = subjectBreakdown.reduce((sum, s) => sum + s.minutes, 0);
    const totalHours = (totalMinutes / 60).toFixed(1);

    return (
        <div className="p-4 sm:p-8 space-y-8 pb-32">
            {/* Page Header */}
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-zinc-500 hover:text-emerald-500 transition-all"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <h1 className="text-xl font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100 italic">Weekly Module <span className="text-emerald-500">Diagnostics</span></h1>
                </div>

                <div className="flex items-baseline gap-2 bg-emerald-500/5 px-6 py-2 rounded-2xl border border-emerald-500/10">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest leading-none">Weekly Load:</span>
                    <span className="text-xl font-black text-emerald-500">{totalHours}H</span>
                </div>
            </header>

            {/* Weekly Velocity Chart */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                <WeeklyChart data={weeklyChartData} />
            </motion.div>

            {/* Insights Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: "Top Module (Weekly)", value: subjectBreakdown.length > 0 ? subjectBreakdown.sort((a, b) => b.minutes - a.minutes)[0]?.name : "None", icon: Database, color: "emerald", desc: "Most focus time spent this week" },
                    { label: "Mean Efficiency (Weekly)", value: `${subjectBreakdown.length > 0 ? (totalMinutes / subjectBreakdown.length).toFixed(0) : 0}m`, icon: Clock, color: "cyan", desc: "Average period per module this week" },
                    { label: "Operational Nodes", value: subjectBreakdown.length, icon: Activity, color: "orange", desc: "Registered tracking subjects" }
                ].map((insight, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white dark:bg-zinc-900/40 p-6 rounded-3xl border border-slate-200 dark:border-zinc-800/80 shadow-sm"
                    >
                        <div className="flex items-center gap-4 mb-4">
                            <div className={`p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500`}>
                                <insight.icon size={20} />
                            </div>
                            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{insight.label}</span>
                        </div>
                        <p className="text-2xl font-black mb-1">{insight.value}</p>
                        <p className="text-[10px] text-zinc-400 font-mono italic">{insight.desc}</p>
                    </motion.div>
                ))}
            </div>

            {/* All Subjects Grid */}
            <div className="space-y-6">
                <div className="flex items-center justify-between px-1">
                    <h2 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500">Neural Performance Reports (Weekly)</h2>
                    <div className="flex gap-2">
                        <button className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                            <PieChart size={18} />
                        </button>
                        <button className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-500 border border-slate-200 dark:border-zinc-800">
                            <TrendingUp size={18} />
                        </button>
                    </div>
                </div>

                {subjectBreakdown.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-200 dark:border-zinc-900 rounded-[40px] gap-4">
                        <Terminal className="text-emerald-500/30" size={60} />
                        <div className="text-center">
                            <h3 className="font-bold text-zinc-900 dark:text-zinc-100 uppercase">Telemetry Offline</h3>
                            <p className="text-xs text-zinc-500 max-w-xs mt-2 font-mono">Register subjects in the engine room to begin diagnostics.</p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {subjectBreakdown.map((subject) => (
                            <SubjectAnalyticsCard
                                key={subject.name}
                                name={subject.name}
                                color={subject.color}
                                totalMinutes={subject.minutes}
                                sessions={0} // Backend needs update for weekly sessions count
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

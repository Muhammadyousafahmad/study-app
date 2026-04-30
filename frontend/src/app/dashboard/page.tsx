"use client";
import {
    Clock, Flame, Target,
    BarChart3, Zap, History,
    CheckCircle2, ArrowRight
} from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useSession } from "@/context/SessionContext";
import { sessionsApi } from "@/lib/api/sessions";
import { goalsApi, GoalSummary } from "@/lib/api/goals";

export default function DashboardPage() {
    const router = useRouter();
    const {
        todayMinutes, streakCount, subjectStats, recentSessions, subjects, refreshData,
        activeSession, selectedSubjectId, elapsedTime
    } = useSession();
    const [goalSumm, setGoalSumm] = useState<GoalSummary | null>(null);

    useEffect(() => {
        goalsApi.getSummary().then(setGoalSumm);
        refreshData();
    }, [refreshData]);

    const getSubjectName = (id?: string) => {
        return subjects.find(s => s.id === id)?.name || "General";
    };

    // Calculate Dynamic Goal Progress
    const computeActiveGoal = () => {
        if (!goalSumm?.daily || goalSumm.daily.length === 0) return null;

        const liveSessionMin = activeSession ? Math.floor(elapsedTime / 60) : 0;
        let selected = null;
        let label = "";

        if (activeSession) {
            const trackingGoal = goalSumm.daily.find(g => g.subjectId === selectedSubjectId);
            if (trackingGoal) {
                selected = trackingGoal;
                label = "Active Tracking Target";
            } else {
                const globalGoal = goalSumm.daily.find(g => !g.subjectId);
                if (globalGoal && globalGoal.achievedMin < globalGoal.targetMin) {
                    selected = globalGoal;
                    label = "Active Global Target";
                }
            }
        }

        if (!selected) {
            const uncompleted = goalSumm.daily.filter(g => g.achievedMin < g.targetMin);
            if (uncompleted.length > 0) {
                selected = uncompleted.sort((a, b) => (b.achievedMin / b.targetMin) - (a.achievedMin / a.targetMin))[0];
                label = "Next Priority Target";
            }
        }

        if (!selected) return null;

        let currentProgressMin = selected.achievedMin;
        if (activeSession && ((selected.subjectId === selectedSubjectId) || (!selected.subjectId && !selectedSubjectId))) {
            currentProgressMin += liveSessionMin;
        }

        return {
            ...selected,
            label,
            currentProgressMin,
            percent: Math.min(100, Math.round((currentProgressMin / selected.targetMin) * 100))
        };
    };

    const smartGoal = computeActiveGoal();

    return (
        <div className="p-4 sm:p-8 space-y-8 pb-32">
            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                {[
                    {
                        label: "Today's Output (Daily)",
                        value: todayMinutes > 0 ? `${Math.floor(todayMinutes / 60)}h ${todayMinutes % 60}m` : "No sessions yet 🚀",
                        subValue: todayMinutes > 0 ? "" : "Start your first study session",
                        icon: Clock,
                        color: "text-cyan-500",
                        bg: "bg-cyan-500/10"
                    },
                    smartGoal ? {
                        label: smartGoal.label,
                        value: `${smartGoal.percent}%`,
                        subValue: `${smartGoal.subject?.name || "Global Goal"} (${smartGoal.currentProgressMin}m / ${smartGoal.targetMin}m)`,
                        icon: Target,
                        color: "text-emerald-500",
                        bg: "bg-emerald-500/10",
                        bar: true,
                        percent: smartGoal.percent,
                        onClick: () => router.push('/goals')
                    } : (
                        goalSumm && goalSumm.daily && goalSumm.daily.length > 0 ? {
                            label: "All Targets Neutralized",
                            value: "100%",
                            subValue: "Awaiting new daily directives",
                            icon: Target,
                            color: "text-yellow-500",
                            bg: "bg-yellow-500/10",
                            bar: true,
                            percent: 100,
                            onClick: () => router.push('/goals')
                        } : {
                            label: "Default Global Goal",
                            value: "0%",
                            subValue: "Set a custom goal in Goals",
                            icon: Target,
                            color: "text-emerald-500",
                            bg: "bg-emerald-500/10",
                            bar: true,
                            percent: 0,
                            onClick: () => router.push('/goals')
                        }
                    ),
                    { label: "Neural Streak", value: `${streakCount} Days`, icon: Flame, color: "text-orange-500", bg: "bg-orange-500/10" }
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        onClick={stat.onClick}
                        className={`bg-white dark:bg-zinc-900/60 p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-zinc-800/80 shadow-sm ${stat.onClick ? 'cursor-pointer hover:border-emerald-500/30 transition-all group' : ''}`}
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-2.5 rounded-xl ${stat.bg} ${stat.color} ${stat.onClick ? 'group-hover:scale-110 transition-transform' : ''}`}>
                                <stat.icon size={20} />
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">{stat.label}</span>
                                {stat.onClick && <ArrowRight size={12} className="text-zinc-400 mt-1 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />}
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <span className={`${stat.value.length > 15 ? 'text-lg' : 'text-2xl sm:text-3xl'} font-black tabular-nums`}>{stat.value}</span>
                            {stat.subValue && <span className="text-[10px] text-zinc-400 mt-1 font-mono uppercase italic text-[9px] truncate">{stat.subValue}</span>}
                        </div>
                        {stat.bar && typeof stat.percent === 'number' && (
                            <div className="mt-4 h-1.5 w-full bg-slate-100 dark:bg-zinc-800/80 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${stat.percent}%` }}
                                    className={`h-full ${stat.percent === 100 ? 'bg-yellow-500' : 'bg-emerald-500'}`}
                                    transition={{ duration: 1 }}
                                />
                            </div>
                        )}
                    </motion.div>
                ))}
            </div>

            {/* Two-Column Layout Footer - FIXED HEIGHT TO MATCH */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-20 items-stretch">
                {/* Distribution Card */}
                <div className="lg:col-span-1 bg-white dark:bg-zinc-900/40 rounded-3xl border border-slate-200 dark:border-zinc-800/80 shadow-sm flex flex-col overflow-hidden h-[400px]">
                    <div className="p-6 border-b border-slate-100 dark:border-zinc-800/50 shrink-0">
                        <h3 className="text-sm font-bold flex items-center gap-2">
                            <BarChart3 size={18} className="text-emerald-500" />
                            Distribution (Daily)
                        </h3>
                    </div>

                    <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-6">
                        {subjectStats.map(s => (
                            <div key={s.name} className="space-y-2">
                                <div className="flex justify-between items-end">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }}></div>
                                        <span className="text-[11px] font-bold uppercase tracking-tight text-zinc-600 dark:text-zinc-300">{s.name}</span>
                                    </div>
                                    <span className="text-xs font-mono font-bold text-emerald-500">{s.minutes}m</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 dark:bg-zinc-800/60 rounded-full overflow-hidden relative">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: todayMinutes > 0 ? `${(s.minutes / todayMinutes) * 100}%` : '0%' }}
                                        className="h-full rounded-full shadow-[0_0_8px_rgba(0,0,0,0.1)]"
                                        style={{ backgroundColor: s.color }}
                                    />
                                </div>
                            </div>
                        ))}
                        {subjectStats.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-full gap-3 opacity-50 bg-slate-50 dark:bg-zinc-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 my-auto py-12">
                                <Zap size={24} className="text-zinc-300" />
                                <p className="text-[10px] font-mono uppercase tracking-widest text-center">Telemetry Sync Offline</p>
                            </div>
                        )}
                    </div>
                    <div className="p-4 bg-slate-50/50 dark:bg-zinc-900/50 border-t border-slate-100 dark:border-zinc-800/50 shrink-0">
                        <p className="text-[9px] font-mono text-zinc-400 text-center uppercase tracking-tighter">Real-time load balancing across active nodes</p>
                    </div>
                </div>

                {/* Recent Sessions Card */}
                <div className="lg:col-span-2 bg-white dark:bg-zinc-900/40 rounded-3xl border border-slate-200 dark:border-zinc-800/80 shadow-sm flex flex-col overflow-hidden h-[400px]">
                    <div className="p-6 border-b border-slate-100 dark:border-zinc-800/50 shrink-0 flex justify-between items-center">
                        <h3 className="text-sm font-bold flex items-center gap-2">
                            <History size={18} className="text-cyan-500" />
                            Recent Focus Sessions
                        </h3>
                        <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest bg-zinc-100 dark:bg-zinc-800 px-3 py-1 rounded-full">Today</span>
                    </div>

                    <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-4">
                        {recentSessions.filter(s => s.endTime).length > 0 ? (
                            recentSessions.filter(s => s.endTime).slice(0, 10).map((session, idx) => (
                                <motion.div
                                    initial={{ opacity: 0, x: 10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    key={session.id}
                                    className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/80 dark:bg-zinc-900/40 border border-slate-100 dark:border-zinc-800/80 hover:border-emerald-500/30 transition-all group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-950 shadow-sm text-emerald-500 border border-slate-100 dark:border-zinc-800 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                                            <CheckCircle2 size={16} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100">{getSubjectName(session.subjectId)}</p>
                                            <p className="text-[10px] font-mono text-zinc-500 mt-1">
                                                {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        <span className="text-sm font-black tabular-nums text-zinc-800 dark:text-zinc-200">{session.duration}m</span>
                                        <div className="px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-tighter bg-emerald-500/10 text-emerald-500">Verified</div>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full gap-4 opacity-50 bg-slate-50 dark:bg-zinc-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 my-auto py-16">
                                <History size={32} className="text-zinc-300" />
                                <div className="text-center">
                                    <p className="text-xs font-black uppercase tracking-widest text-zinc-400">Tactical Silence</p>
                                    <p className="text-[10px] font-mono mt-1 italic">No recorded sessions for this cycle</p>
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="p-4 bg-slate-50/50 dark:bg-zinc-900/50 border-t border-slate-100 dark:border-zinc-800/50 shrink-0 text-right">
                        <button onClick={() => router.push('/analytics')} className="text-[9px] font-black uppercase tracking-widest text-zinc-400 hover:text-emerald-500 transition-colors flex items-center gap-1 ml-auto">
                            Full Mission Log <ArrowRight size={10} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

"use client";
import {
    Clock, Calendar, Filter, History, Loader2,
    CheckCircle2, Zap, Trophy, TrendingUp,
    ChevronDown, X, Search
} from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { sessionsApi, HistorySession, HistoryStats } from "@/lib/api/sessions";
import { useSession } from "@/context/SessionContext";

type DateRange = "today" | "week" | "month" | "all";

export default function HistoryPage() {
    const { subjects } = useSession();
    const [sessions, setSessions] = useState<HistorySession[]>([]);
    const [stats, setStats] = useState<HistoryStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [dateRange, setDateRange] = useState<DateRange>("all");
    const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [showFilters, setShowFilters] = useState(false);

    const getDateParams = (range: DateRange) => {
        const now = new Date();
        let from: string | undefined;
        if (range === "today") {
            const d = new Date(now);
            d.setHours(0, 0, 0, 0);
            from = d.toISOString();
        } else if (range === "week") {
            const d = new Date(now);
            d.setDate(d.getDate() - 6);
            d.setHours(0, 0, 0, 0);
            from = d.toISOString();
        } else if (range === "month") {
            const d = new Date(now);
            d.setDate(d.getDate() - 29);
            d.setHours(0, 0, 0, 0);
            from = d.toISOString();
        }
        return { from, to: undefined };
    };

    const fetchHistory = async () => {
        setIsLoading(true);
        try {
            const { from, to } = getDateParams(dateRange);
            const res = await sessionsApi.getHistory({
                from,
                to,
                subjectId: selectedSubjectId || undefined,
            });
            setSessions(res.sessions);
            setStats(res.stats);
        } catch (e) {
            console.error("History fetch error:", e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dateRange, selectedSubjectId]);

    // Group sessions by date
    const groupedSessions = useMemo(() => {
        let filtered = sessions;
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            filtered = sessions.filter(
                (s) =>
                    s.subject?.name?.toLowerCase().includes(q) ||
                    s.note?.toLowerCase().includes(q)
            );
        }
        const groups: Record<string, HistorySession[]> = {};
        filtered.forEach((session) => {
            const dateKey = new Date(session.startTime).toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
            });
            if (!groups[dateKey]) groups[dateKey] = [];
            groups[dateKey].push(session);
        });
        return groups;
    }, [sessions, searchQuery]);

    const dateRangeOptions: { label: string; value: DateRange }[] = [
        { label: "Today", value: "today" },
        { label: "This Week", value: "week" },
        { label: "This Month", value: "month" },
        { label: "All Time", value: "all" },
    ];

    const formatDuration = (minutes: number) => {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        if (h > 0) return `${h}h ${m}m`;
        return `${m}m`;
    };

    const formatTimeRange = (start: string, end?: string) => {
        const s = new Date(start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        if (!end) return s;
        const e = new Date(end).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        return `${s} → ${e}`;
    };

    const getRelativeDate = (dateStr: string) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const sessionDate = new Date(dateStr.replace(/,/g, ""));

        // Try to compare to today/yesterday
        const todayLabel = today.toLocaleDateString("en-US", {
            weekday: "long", year: "numeric", month: "long", day: "numeric",
        });
        const yesterdayLabel = yesterday.toLocaleDateString("en-US", {
            weekday: "long", year: "numeric", month: "long", day: "numeric",
        });

        if (dateStr === todayLabel) return "Today";
        if (dateStr === yesterdayLabel) return "Yesterday";
        return dateStr;
    };

    if (isLoading && sessions.length === 0) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <Loader2 className="text-emerald-500 animate-spin" size={32} />
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-8 space-y-8 pb-32">
            {/* Page Header */}
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-500">
                        <History size={24} />
                    </div>
                    <div>
                        <h1 className="text-xl font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100 italic">
                            Session <span className="text-cyan-500">Archive</span>
                        </h1>
                        <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mt-1">
                            Complete mission log database
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold uppercase tracking-wider transition-all ${showFilters
                            ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-500"
                            : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-zinc-500 hover:border-cyan-500/30"
                            }`}
                    >
                        <Filter size={14} />
                        Filters
                        <ChevronDown size={12} className={`transition-transform ${showFilters ? "rotate-180" : ""}`} />
                    </button>
                </div>
            </header>

            {/* Filters Panel */}
            <AnimatePresence>
                {showFilters && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="bg-white dark:bg-zinc-900/60 rounded-3xl border border-slate-200 dark:border-zinc-800/80 p-6 space-y-5">
                            {/* Date Range */}
                            <div>
                                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-3 block">
                                    Time Range
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {dateRangeOptions.map((opt) => (
                                        <button
                                            key={opt.value}
                                            onClick={() => setDateRange(opt.value)}
                                            className={`px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all ${dateRange === opt.value
                                                ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/20"
                                                : "bg-slate-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                                                }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Subject Filter */}
                            <div>
                                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-3 block">
                                    Module Filter
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        onClick={() => setSelectedSubjectId(null)}
                                        className={`px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all ${!selectedSubjectId
                                            ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                                            : "bg-slate-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                                            }`}
                                    >
                                        All Modules
                                    </button>
                                    {subjects.map((sub) => (
                                        <button
                                            key={sub.id}
                                            onClick={() => setSelectedSubjectId(sub.id)}
                                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all ${selectedSubjectId === sub.id
                                                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                                                : "bg-slate-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                                                }`}
                                        >
                                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: sub.color }} />
                                            {sub.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Search */}
                            <div>
                                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-3 block">
                                    Quick Search
                                </label>
                                <div className="relative">
                                    <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                                    <input
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search by subject or note..."
                                        className="w-full bg-slate-50 dark:bg-zinc-800/50 border border-slate-200 dark:border-zinc-700 rounded-xl pl-10 pr-10 py-2.5 text-xs outline-none focus:border-cyan-500 transition-colors"
                                    />
                                    {searchQuery && (
                                        <button
                                            onClick={() => setSearchQuery("")}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                                        >
                                            <X size={14} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Stats Summary Grid */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {[
                        { label: "Total Sessions", value: stats.totalSessions, icon: CheckCircle2, bgColor: "rgba(16,185,129,0.1)", textColor: "#10b981" },
                        { label: "Total Time", value: formatDuration(stats.totalMinutes), icon: Clock, bgColor: "rgba(6,182,212,0.1)", textColor: "#06b6d4" },
                        { label: "Avg Session", value: formatDuration(stats.avgMinutes), icon: TrendingUp, bgColor: "rgba(139,92,246,0.1)", textColor: "#8b5cf6" },
                        { label: "Longest Session", value: formatDuration(stats.longestSession), icon: Trophy, bgColor: "rgba(249,115,22,0.1)", textColor: "#f97316" },
                        { label: "Best Day", value: stats.mostProductiveDay, icon: Zap, bgColor: "rgba(234,179,8,0.1)", textColor: "#eab308" },
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="bg-white dark:bg-zinc-900/60 p-4 rounded-2xl border border-slate-200 dark:border-zinc-800/80 shadow-sm"
                        >
                            <div className="p-2 rounded-lg w-fit mb-3" style={{ backgroundColor: stat.bgColor, color: stat.textColor }}>
                                <stat.icon size={16} />
                            </div>
                            <p className="text-lg font-black tabular-nums truncate">{stat.value}</p>
                            <p className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest mt-1">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Session Timeline */}
            <div className="space-y-8">
                {Object.keys(groupedSessions).length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-200 dark:border-zinc-800 rounded-[32px] gap-4"
                    >
                        <History className="text-zinc-300 dark:text-zinc-700" size={48} />
                        <div className="text-center">
                            <h3 className="font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider text-sm">
                                No Records Found
                            </h3>
                            <p className="text-xs text-zinc-400 font-mono mt-2 max-w-xs">
                                {searchQuery
                                    ? "No sessions match your search query. Try different keywords."
                                    : "No completed sessions found for the selected filters. Start tracking to build your archive."}
                            </p>
                        </div>
                    </motion.div>
                ) : (
                    Object.entries(groupedSessions).map(([dateKey, daySessions], groupIdx) => (
                        <motion.div
                            key={dateKey}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: groupIdx * 0.05 }}
                        >
                            {/* Date Header */}
                            <div className="flex items-center gap-4 mb-4">
                                <div className="flex items-center gap-2 bg-slate-100 dark:bg-zinc-800/60 px-4 py-1.5 rounded-full">
                                    <Calendar size={12} className="text-cyan-500" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600 dark:text-zinc-300">
                                        {getRelativeDate(dateKey)}
                                    </span>
                                </div>
                                <div className="flex-1 h-px bg-slate-200 dark:bg-zinc-800" />
                                <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest">
                                    {daySessions.length} session{daySessions.length !== 1 ? "s" : ""} ·{" "}
                                    {formatDuration(daySessions.reduce((sum, s) => sum + (s.duration || 0), 0))}
                                </span>
                            </div>

                            {/* Sessions List */}
                            <div className="space-y-3 pl-2 border-l-2 border-slate-200 dark:border-zinc-800 ml-2">
                                {daySessions.map((session, idx) => (
                                    <motion.div
                                        key={session.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.03 }}
                                        className="relative ml-4 flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-zinc-900/40 border border-slate-100 dark:border-zinc-800/80 hover:border-cyan-500/30 transition-all group"
                                    >
                                        {/* Timeline Dot */}
                                        <div
                                            className="absolute -left-[23px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-white dark:border-zinc-950 shadow-sm"
                                            style={{ backgroundColor: session.subject?.color || "#10b981" }}
                                        />

                                        <div className="flex items-center gap-4 min-w-0">
                                            <div
                                                className="p-2.5 rounded-xl shadow-sm border border-slate-100 dark:border-zinc-800 group-hover:scale-105 transition-transform shrink-0"
                                                style={{ backgroundColor: `${session.subject?.color || "#10b981"}15` }}
                                            >
                                                <CheckCircle2
                                                    size={16}
                                                    style={{ color: session.subject?.color || "#10b981" }}
                                                />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-xs font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100 truncate">
                                                    {session.subject?.name || "General"}
                                                </p>
                                                <p className="text-[10px] font-mono text-zinc-400 mt-1 truncate">
                                                    {formatTimeRange(session.startTime, session.endTime)}
                                                </p>
                                                {session.note && (
                                                    <p className="text-[10px] text-zinc-400 mt-1 italic truncate max-w-[200px]">
                                                        &quot;{session.note}&quot;
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end gap-1 shrink-0 ml-4">
                                            <span className="text-sm font-black tabular-nums text-zinc-800 dark:text-zinc-200">
                                                {formatDuration(session.duration || 0)}
                                            </span>
                                            <div
                                                className="px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-tighter"
                                                style={{
                                                    backgroundColor: `${session.subject?.color || "#10b981"}15`,
                                                    color: session.subject?.color || "#10b981",
                                                }}
                                            >
                                                Completed
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    ))
                )}
            </div>

            {/* Loading indicator for refetches */}
            {isLoading && sessions.length > 0 && (
                <div className="flex justify-center py-8">
                    <Loader2 className="text-cyan-500 animate-spin" size={24} />
                </div>
            )}
        </div>
    );
}

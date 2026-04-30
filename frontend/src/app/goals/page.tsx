"use client";
import {
    Target, Plus, Clock, Trophy, Flame,
    ChevronLeft, Trash2, Loader2, Zap,
    CheckCircle2, CircleDot, TrendingUp,
    BookOpen
} from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { goalsApi, Goal, GoalSummary } from "@/lib/api/goals";
import { useSession } from "@/context/SessionContext";

export default function GoalsPage() {
    const router = useRouter();
    const { subjects } = useSession();
    const [summary, setSummary] = useState<GoalSummary | null>(null);
    const [history, setHistory] = useState<Goal[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);

    // Form State
    const [newType, setNewType] = useState<"daily" | "weekly">("daily");
    const [newTargetHours, setNewTargetHours] = useState("2");
    const [newTargetMinutes, setNewTargetMinutes] = useState("0");
    const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
    const [isCreating, setIsCreating] = useState(false);

    const refresh = async () => {
        try {
            const [summaryData, historyData] = await Promise.all([
                goalsApi.getSummary(),
                goalsApi.getHistory(),
            ]);
            setSummary(summaryData);
            setHistory(historyData);
        } catch (err) {
            console.error("Goals fetch error:", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { refresh(); }, []);

    const handleCreate = async () => {
        const totalMin = (parseInt(newTargetHours) || 0) * 60 + (parseInt(newTargetMinutes) || 0);
        if (totalMin <= 0) return;
        setIsCreating(true);
        try {
            await goalsApi.create(newType, totalMin, selectedSubjectId || undefined);
            setShowCreate(false);
            setNewTargetHours("2");
            setNewTargetMinutes("0");
            setSelectedSubjectId("");
            await refresh();
        } catch (err) {
            console.error(err);
        } finally {
            setIsCreating(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await goalsApi.delete(id);
            await refresh();
        } catch (err) {
            console.error(err);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-white dark:bg-zinc-950 flex items-center justify-center">
                <Loader2 className="text-emerald-500 animate-spin" size={32} />
            </div>
        );
    }

    const allGoals = [...(summary?.daily || []), ...(summary?.weekly || [])];
    const completedGoals = allGoals.filter(g => g.isCompleted);
    const activeGoals = allGoals.filter(g => !g.isCompleted);

    return (
        <div className="p-4 sm:p-8 space-y-8 pb-32">
            {/* Header */}
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-zinc-500 hover:text-emerald-500 transition-all"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <h1 className="text-xl font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100 italic">
                        Mission <span className="text-emerald-500">Objectives</span>
                    </h1>
                </div>

                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setShowCreate(!showCreate)}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-400 text-white rounded-2xl font-bold text-xs uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all"
                >
                    <Plus size={16} />
                    Deploy Objective
                </motion.button>
            </header>

            {/* Create Goal Panel */}
            <AnimatePresence>
                {showCreate && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="bg-white dark:bg-zinc-900/60 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-zinc-800/80 shadow-sm space-y-6">
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500">New Objective Configuration</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    {/* Type Selector */}
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Temporal Scale</label>
                                        <div className="flex gap-3">
                                            {(["daily", "weekly"] as const).map(type => (
                                                <button
                                                    key={type}
                                                    onClick={() => setNewType(type)}
                                                    className={`flex-1 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest border-2 transition-all ${newType === type
                                                        ? "bg-emerald-500/10 border-emerald-500 text-emerald-500"
                                                        : "bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-zinc-500 hover:border-zinc-400"
                                                        }`}
                                                >
                                                    {type === "daily" ? "🎯 Daily" : "📅 Weekly"}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Subject Selector */}
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Subject Multiplier (Optional)</label>
                                        <div className="relative">
                                            <select
                                                value={selectedSubjectId}
                                                onChange={(e) => setSelectedSubjectId(e.target.value)}
                                                className="w-full p-4 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl text-xs font-bold uppercase tracking-widest focus:outline-none focus:border-emerald-500 appearance-none transition-colors"
                                            >
                                                <option value="">Global (All Subjects)</option>
                                                {subjects.map(s => (
                                                    <option key={s.id} value={s.id}>{s.name}</option>
                                                ))}
                                            </select>
                                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                                                <BookOpen size={16} />
                                            </div>
                                        </div>
                                        <p className="text-[9px] font-mono text-zinc-400 italic">Leaves blank to track total study time across all subjects.</p>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    {/* Target Input */}
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Target Duration</label>
                                        <div className="flex gap-4">
                                            <div className="flex-1">
                                                <div className="relative">
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="168"
                                                        value={newTargetHours}
                                                        onChange={e => setNewTargetHours(e.target.value)}
                                                        className="w-full p-4 pr-12 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl text-2xl font-black tabular-nums text-center focus:outline-none focus:border-emerald-500 transition-colors"
                                                    />
                                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-400 uppercase">hrs</span>
                                                </div>
                                            </div>
                                            <div className="flex-1">
                                                <div className="relative">
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="59"
                                                        value={newTargetMinutes}
                                                        onChange={e => setNewTargetMinutes(e.target.value)}
                                                        className="w-full p-4 pr-12 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl text-2xl font-black tabular-nums text-center focus:outline-none focus:border-emerald-500 transition-colors"
                                                    />
                                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-400 uppercase">min</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Quick Presets */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Tactical Presets</label>
                                        <div className="flex flex-wrap gap-2">
                                            {(newType === "daily"
                                                ? [
                                                    { label: "30m", h: "0", m: "30" },
                                                    { label: "1h", h: "1", m: "0" },
                                                    { label: "2h", h: "2", m: "0" },
                                                    { label: "3h", h: "3", m: "0" },
                                                    { label: "4h", h: "4", m: "0" },
                                                ]
                                                : [
                                                    { label: "5h", h: "5", m: "0" },
                                                    { label: "10h", h: "10", m: "0" },
                                                    { label: "20h", h: "20", m: "0" },
                                                    { label: "40h", h: "40", m: "0" },
                                                ]
                                            ).map(preset => (
                                                <button
                                                    key={preset.label}
                                                    onClick={() => { setNewTargetHours(preset.h); setNewTargetMinutes(preset.m); }}
                                                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-500/10 hover:text-emerald-500 transition-all border border-transparent hover:border-emerald-500/30"
                                                >
                                                    {preset.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Submit */}
                            <motion.button
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.98 }}
                                disabled={isCreating}
                                onClick={handleCreate}
                                className="w-full py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {isCreating ? <Loader2 size={16} className="animate-spin" /> : <Target size={16} />}
                                {isCreating ? "Deploying..." : "Deploy Objective"}
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: "Today's Output", value: `${Math.floor((summary?.todayMinutes || 0) / 60)}h ${(summary?.todayMinutes || 0) % 60}m`, icon: Clock, color: "text-cyan-500", bg: "bg-cyan-500/10" },
                    { label: "Weekly Output", value: `${Math.floor((summary?.weekMinutes || 0) / 60)}h ${(summary?.weekMinutes || 0) % 60}m`, icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-500/10" },
                    { label: "Objectives Met", value: summary?.totalCompleted || 0, icon: Trophy, color: "text-amber-500", bg: "bg-amber-500/10" },
                    { label: "Active Goals", value: activeGoals.length, icon: Flame, color: "text-orange-500", bg: "bg-orange-500/10" },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="bg-white dark:bg-zinc-900/60 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-zinc-800/80 shadow-sm"
                    >
                        <div className={`p-2 rounded-xl ${stat.bg} ${stat.color} w-fit mb-3`}>
                            <stat.icon size={18} />
                        </div>
                        <p className="text-lg sm:text-xl font-black tabular-nums">{stat.value}</p>
                        <p className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest mt-1">{stat.label}</p>
                    </motion.div>
                ))}
            </div>

            {/* Active Goals */}
            <div className="space-y-6">
                <h2 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
                    <CircleDot size={14} className="text-emerald-500" />
                    Active Objectives ({activeGoals.length})
                </h2>

                {activeGoals.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-slate-200 dark:border-zinc-800 rounded-3xl gap-4">
                        <Target className="text-emerald-500/30" size={48} />
                        <div className="text-center">
                            <h3 className="font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-widest text-sm">No Active Objectives</h3>
                            <p className="text-xs text-zinc-500 font-mono mt-2 max-w-xs">Deploy your first objective to start tracking your study goals.</p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {activeGoals.map((goal, idx) => (
                            <GoalCard key={goal.id} goal={goal} onDelete={handleDelete} delay={idx * 0.05} />
                        ))}
                    </div>
                )}
            </div>

            {/* Completed Goals */}
            {completedGoals.length > 0 && (
                <div className="space-y-6">
                    <h2 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500 flex items-center gap-2">
                        <CheckCircle2 size={14} className="text-emerald-500" />
                        Completed ({completedGoals.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {completedGoals.map((goal, idx) => (
                            <GoalCard key={goal.id} goal={goal} onDelete={handleDelete} delay={idx * 0.05} />
                        ))}
                    </div>
                </div>
            )}

            {/* Goal History */}
            {history.length > 0 && (
                <div className="space-y-6">
                    <h2 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500">Mission History (Last 10)</h2>
                    <div className="bg-white dark:bg-zinc-900/40 rounded-3xl border border-slate-200 dark:border-zinc-800/80 shadow-sm overflow-hidden">
                        <div className="divide-y divide-slate-100 dark:divide-zinc-800/50">
                            {history.slice(0, 10).map(goal => (
                                <div key={goal.id} className="flex items-center justify-between p-4 sm:px-6 hover:bg-slate-50 dark:hover:bg-zinc-900/60 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${goal.isCompleted ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'}`} />
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-bold uppercase tracking-widest">{goal.type}</span>
                                                {goal.subject && (
                                                    <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-tighter bg-emerald-500/10 px-1.5 py-0.5 rounded">
                                                        {goal.subject.name}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-[10px] font-mono text-zinc-500">
                                                {new Date(goal.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-sm font-black tabular-nums">
                                            {goal.achievedMin}/{goal.targetMin}m
                                        </span>
                                        {goal.isCompleted && (
                                            <span className="ml-2 text-[9px] font-bold uppercase text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">Done</span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── Goal Card Component ───
function GoalCard({ goal, onDelete, delay }: { goal: Goal; onDelete: (id: string) => void; delay: number }) {
    const progress = Math.min(100, Math.round((goal.achievedMin / goal.targetMin) * 100));
    const h = Math.floor(goal.targetMin / 60);
    const m = goal.targetMin % 60;
    const achievedH = Math.floor(goal.achievedMin / 60);
    const achievedM = goal.achievedMin % 60;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            className={`relative bg-white dark:bg-zinc-900/60 p-6 rounded-3xl border shadow-sm overflow-hidden ${goal.isCompleted
                ? "border-emerald-500/30 bg-emerald-500/5"
                : "border-slate-200 dark:border-zinc-800/80"
                }`}
        >
            {/* Completed Badge */}
            {goal.isCompleted && (
                <div className="absolute top-4 right-4">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="p-2 rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                    >
                        <CheckCircle2 size={16} />
                    </motion.div>
                </div>
            )}

            {/* Type & Subject Badge */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${goal.type === 'daily'
                    ? 'bg-cyan-500/10 text-cyan-500 border border-cyan-500/20'
                    : 'bg-violet-500/10 text-violet-500 border border-violet-500/20'
                    }`}>
                    {goal.type === 'daily' ? '🎯 Daily' : '📅 Weekly'}
                </span>

                {goal.subject && (
                    <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-zinc-800 rounded-full border border-slate-200 dark:border-zinc-700">
                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: goal.subject.color }} />
                        <span className="text-[9px] font-black uppercase tracking-widest text-zinc-600 dark:text-zinc-300">
                            {goal.subject.name}
                        </span>
                    </div>
                )}

                <span className="text-[10px] font-mono text-zinc-400">
                    {new Date(goal.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
            </div>

            {/* Target */}
            <div className="mb-4">
                <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-1">Target Duration</p>
                <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-black tabular-nums tracking-tighter">
                        {h > 0 && <>{h}h </>}{m > 0 && <>{m}m</>}{h === 0 && m === 0 && '0m'}
                    </p>
                    {goal.subject && <span className="text-[10px] font-mono text-zinc-400 uppercase italic">for {goal.subject.name}</span>}
                </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2 mb-4">
                <div className="flex justify-between items-end">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Progress</span>
                    <span className={`text-xs font-black tabular-nums ${goal.isCompleted ? 'text-emerald-500' : ''}`}>{progress}%</span>
                </div>
                <div className="h-3 w-full bg-slate-100 dark:bg-zinc-800/60 rounded-full overflow-hidden shadow-inner">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className={`h-full rounded-full ${goal.isCompleted
                            ? 'bg-gradient-to-r from-emerald-500 to-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                            : progress > 50
                                ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 shadow-[0_0_8px_rgba(6,182,212,0.3)]'
                                : 'bg-gradient-to-r from-zinc-400 to-cyan-500'
                            }`}
                    />
                </div>
            </div>

            {/* Achieved */}
            <div className="flex justify-between items-center">
                <div>
                    <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Achieved</p>
                    <p className="text-sm font-bold tabular-nums mt-0.5">
                        {achievedH > 0 && <>{achievedH}h </>}{achievedM}m <span className="text-zinc-400">/ {h > 0 && <>{h}h </>}{m > 0 && <>{m}m</>}</span>
                    </p>
                </div>

                {!goal.isCompleted && (
                    <button
                        onClick={() => onDelete(goal.id)}
                        className="p-2.5 rounded-xl bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20 transition-all group"
                    >
                        <Trash2 size={14} className="group-hover:scale-110 transition-transform" />
                    </button>
                )}
            </div>
        </motion.div>
    );
}

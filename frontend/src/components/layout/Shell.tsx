"use client";
import React, { useState } from "react";
import {
    Activity, Clock, Flame, Play, Target, Terminal,
    BarChart3, Settings, LogOut, Loader2,
    Sun, Moon, X, Plus, CheckCircle2, Trash2, Search, Bell, Crosshair, History
} from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import { useSession } from "@/context/SessionContext";

const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + 'h ' : ''}${m}m ${s}s`;
};

const SubjectModuleSection = () => {
    const { subjects, selectedSubjectId, setSelectedSubjectId, activeSession, addSubject, deleteSubject } = useSession();
    const [isAdding, setIsAdding] = useState(false);
    const [name, setName] = useState("");

    const handleSubmit = async () => {
        if (!name.trim()) return;
        await addSubject(name);
        setName("");
        setIsAdding(false);
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center px-1">
                <h3 className="text-xs font-mono text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">Focus Modules</h3>
                <motion.button
                    whileHover={{ rotate: 90 }}
                    onClick={() => setIsAdding(!isAdding)}
                    className="text-emerald-500 hover:bg-emerald-500/10 p-1 rounded-lg"
                >
                    <Plus size={16} />
                </motion.button>
            </div>

            <AnimatePresence>
                {isAdding && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-4 space-y-3"
                    >
                        <input
                            autoFocus
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                            placeholder="Module Name..."
                            className="w-full bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-emerald-500 transition-colors"
                        />
                        <button
                            onClick={handleSubmit}
                            className="w-full py-2 bg-emerald-500 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest"
                        >
                            Confirm Load
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto no-scrollbar pr-1">
                {subjects.length === 0 ? (
                    <div className="text-center py-6 border-2 border-dashed border-slate-100 dark:border-zinc-900 rounded-2xl opacity-50">
                        <p className="text-[10px] text-zinc-400 uppercase font-mono">No Modules Connected</p>
                    </div>
                ) : (
                    subjects.map((subject) => (
                        <div key={subject.id} className="group flex items-center gap-2">
                            <button
                                disabled={!!activeSession}
                                onClick={() => setSelectedSubjectId(selectedSubjectId === subject.id ? null : subject.id)}
                                className={`flex-1 flex items-center justify-between p-3.5 rounded-2xl border transition-all ${selectedSubjectId === subject.id
                                    ? "bg-emerald-500/5 border-emerald-500/50 shadow-sm"
                                    : "bg-white dark:bg-zinc-900/50 border-slate-100 dark:border-zinc-800/80 hover:border-slate-300 dark:hover:border-zinc-700"
                                    } ${activeSession && selectedSubjectId !== subject.id ? "opacity-40 grayscale pointer-events-none" : ""}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: subject.color }}></div>
                                    <span className={`text-[11px] font-bold ${selectedSubjectId === subject.id ? "text-emerald-500" : ""}`}>
                                        {subject.name}
                                    </span>
                                </div>
                                {selectedSubjectId === subject.id && (
                                    <motion.div layoutId="check" initial={{ scale: 0 }} animate={{ scale: 1 }}>
                                        <CheckCircle2 size={14} className="text-emerald-500" />
                                    </motion.div>
                                )}
                            </button>

                            {!activeSession && (
                                <button
                                    onClick={() => deleteSubject(subject.id)}
                                    className="p-3.5 rounded-2xl bg-red-500/5 border border-red-500/10 text-red-500 opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-all scale-95 hover:scale-100"
                                >
                                    <Trash2 size={14} />
                                </button>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
const RightPanelContent = () => {
    const { theme, setTheme } = useTheme();
    const router = useRouter();
    const {
        activeSession, elapsedTime, subjects, selectedSubjectId,
        startSession, stopSession
    } = useSession();
    const [errorMsg, setErrorMsg] = useState("");

    const handleAction = () => {
        if (activeSession) {
            stopSession();
        } else {
            if (!selectedSubjectId) {
                setErrorMsg("Select a module first");
                setTimeout(() => setErrorMsg(""), 3000);
                return;
            }
            startSession();
        }
    };

    return (
        <div className="flex flex-col h-full gap-8">
            <div className="w-full flex-shrink-0">
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAction}
                    className={`Relative overflow-hidden w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.15em] shadow-2xl transition-all ${activeSession
                        ? "bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500/20 shadow-red-500/10"
                        : "bg-gradient-to-r from-emerald-500 to-emerald-400 text-white shadow-emerald-500/20"
                        }`}
                >
                    {activeSession && (
                        <motion.div

                            initial={{ opacity: 0 }}
                            animate={{ opacity: [0, 0.2, 0] }}
                            transition={{ repeat: Infinity, duration: 2 }}
                            className="absolute inset-0 bg-red-500"
                        />
                    )}
                    <span className="relative z-10 flex items-center justify-center gap-2">
                        {activeSession ? <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" /> : <Play size={14} fill="currentColor" />}
                        {activeSession ? "Terminate Engine" : "Initialize Engine"}
                    </span>
                </motion.button>
                {errorMsg && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-red-500 text-[10px] uppercase font-bold text-center mt-3 tracking-widest"
                    >
                        {errorMsg}
                    </motion.div>
                )}
            </div>

            <div className="relative bg-[#ffffff] dark:bg-[#121214] rounded-[24px] p-6 sm:p-8 border border-slate-200/60 dark:border-zinc-800/60 shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)] min-h-[140px] flex flex-col justify-center">
                <div className="text-4xl sm:text-5xl font-mono font-black text-emerald-500 dark:text-emerald-400 mb-1 tabular-nums tracking-tighter drop-shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                    {activeSession ? formatTime(elapsedTime) : "0m 00s"}
                </div>
                <div className="flex items-center gap-2 mt-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${activeSession ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-500'}`} />
                    <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono uppercase tracking-widest leading-none">
                        {activeSession ? (
                            <>Subject: <span className="text-emerald-500 font-bold">{subjects.find(s => s.id === selectedSubjectId)?.name || "General"}</span></>
                        ) : "Engine Offline"}
                    </p>
                </div>
            </div>

            <SubjectModuleSection />
        </div>
    );
};

export default function Shell({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const {
        activeSession, userData, isLoading
    } = useSession();
    const [isMobilePanelOpen, setIsMobilePanelOpen] = useState(false);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-white dark:bg-zinc-950 flex items-center justify-center transition-colors duration-300">
                <Loader2 className="text-emerald-500 animate-spin" size={32} />
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-sans selection:bg-emerald-500/30 overflow-hidden transition-colors duration-300">
            {/* Nav Sidebar */}
            <aside className="hidden lg:flex w-64 flex-col py-8 border-r border-slate-200 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-zinc-900/20 backdrop-blur-xl shrink-0">
                <div onClick={() => router.push('/dashboard')} className="flex items-center gap-3 px-6 mb-10 cursor-pointer group">
                    <div className="bg-emerald-500 p-2.5 rounded-2xl text-white shadow-lg group-hover:scale-105 transition-all">
                        <Activity size={20} />
                    </div>
                    <span className="font-black text-sm uppercase tracking-widest text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-500 transition-colors">DevPulse</span>
                </div>
                <nav className="flex flex-col gap-2 px-4">
                    <div
                        onClick={() => router.push('/dashboard')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all ${pathname === '/dashboard' ? 'bg-emerald-500/10 text-emerald-500' : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-zinc-100'}`}
                    >
                        <Terminal size={20} />
                        <span className="text-xs font-bold uppercase tracking-wider">Dashboard</span>
                    </div>
                    <div
                        onClick={() => router.push('/analytics')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all ${pathname === '/analytics' ? 'bg-emerald-500/10 text-emerald-500' : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-zinc-100'}`}
                    >
                        <BarChart3 size={20} />
                        <span className="text-xs font-bold uppercase tracking-wider">Analytics</span>
                    </div>
                    <div
                        onClick={() => router.push('/goals')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all ${pathname === '/goals' ? 'bg-emerald-500/10 text-emerald-500' : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-zinc-100'}`}
                    >
                        <Crosshair size={20} />
                        <span className="text-xs font-bold uppercase tracking-wider">Goals</span>
                    </div>
                    <div
                        onClick={() => router.push('/history')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all ${pathname === '/history' ? 'bg-emerald-500/10 text-emerald-500' : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-zinc-100'}`}
                    >
                        <History size={20} />
                        <span className="text-xs font-bold uppercase tracking-wider">History</span>
                    </div>
                    <div
                        onClick={() => router.push('/settings')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all mt-4 ${pathname === '/settings' ? 'bg-emerald-500/10 text-emerald-500' : 'text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 hover:text-zinc-900 dark:hover:text-zinc-100'}`}
                    >
                        <Settings size={20} />
                        <span className="text-xs font-bold uppercase tracking-wider">Config</span>
                    </div>
                </nav>
                <div className="mt-auto px-4 pb-4">
                    <button
                        onClick={() => {
                            localStorage.removeItem("token");
                            document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
                            router.push("/");
                        }}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all w-full text-red-500 hover:bg-red-500/10 font-bold text-xs uppercase tracking-wider"
                    >
                        <LogOut size={20} />
                        <span>Disconnect</span>
                    </button>
                </div>
            </aside>

            <div className="flex-1 flex flex-col min-w-0">
                {/* Global Header */}
                <header className="h-20 border-b border-slate-200 dark:border-zinc-800/80 flex items-center justify-between px-4 sm:px-8 bg-white/50 dark:bg-zinc-950/40 backdrop-blur-md z-30 shrink-0">
                    <div
                        onClick={() => router.push('/settings')}
                        className="flex items-center gap-3 sm:gap-4 truncate cursor-pointer hover:opacity-80 transition-opacity"
                        title="Go to Config"
                    >
                        <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-white font-bold shadow-lg shadow-emerald-500/10 text-sm sm:text-base shrink-0">
                            {userData?.name ? userData.name[0].toUpperCase() : 'U'}
                        </div>
                        <div className="hidden sm:block truncate">
                            <h2 className="text-sm font-bold leading-none truncate">{userData?.name || 'User'}</h2>
                            <p className="text-[10px] font-mono text-zinc-500 mt-1 uppercase tracking-tighter">Status: {activeSession ? 'Tracking Active' : 'Standby'}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                        <button
                            onClick={() => setIsMobilePanelOpen(true)}
                            className="xl:hidden p-2.5 rounded-xl bg-emerald-500 text-white dark:text-zinc-950 shadow-lg shadow-emerald-500/20 flex items-center gap-2 active:scale-95 transition-transform"
                        >
                            <Play size={16} fill="currentColor" />
                            <span className="text-xs font-black uppercase hidden sm:block">Engine</span>
                        </button>
                    </div>
                </header>

                <main className="flex-1 flex overflow-hidden relative">
                    <div className="flex-1 overflow-y-auto no-scrollbar relative min-w-0">
                        {children}
                    </div>

                    {/* Shared Desktop Right Panel */}
                    <aside className="w-80 border-l border-slate-200 dark:border-zinc-800/80 bg-slate-50/30 dark:bg-zinc-950/40 backdrop-blur-xl p-8 hidden xl:flex shrink-0">
                        <RightPanelContent />
                    </aside>

                    {/* Shared Mobile Drawer */}
                    <AnimatePresence>
                        {isMobilePanelOpen && (
                            <>
                                <motion.div
                                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    onClick={() => setIsMobilePanelOpen(false)}
                                    className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm z-40 xl:hidden"
                                />
                                <motion.div
                                    initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                                    className="absolute right-0 top-0 bottom-0 w-[85vw] sm:w-80 bg-white dark:bg-zinc-950 border-l border-slate-200 dark:border-zinc-900 z-50 p-6 sm:p-8 overflow-y-auto no-scrollbar xl:hidden shadow-2xl"
                                >
                                    <div className="flex justify-between items-center mb-6 shrink-0">
                                        <h3 className="font-black text-[10px] uppercase tracking-[0.2em] text-emerald-500">Telemetry Engine</h3>
                                        <button onClick={() => setIsMobilePanelOpen(false)} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors">
                                            <X size={20} />
                                        </button>
                                    </div>
                                    <RightPanelContent />
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>
                </main>

                {/* Mobile Bottom Navigation */}
                <nav className="lg:hidden shrink-0 border-t border-slate-200 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md px-6 py-3 flex items-center justify-around z-30 pb-safe">
                    <button
                        onClick={() => router.push('/dashboard')}
                        className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${pathname === '/dashboard' ? 'text-emerald-500 bg-emerald-500/10' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'}`}
                    >
                        <LayoutDashboard size={20} />
                        <span className="text-[9px] font-black uppercase tracking-widest leading-none">Dash</span>
                    </button>
                    <button
                        onClick={() => router.push('/analytics')}
                        className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${pathname === '/analytics' ? 'text-emerald-500 bg-emerald-500/10' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'}`}
                    >
                        <BarChart3 size={20} />
                        <span className="text-[9px] font-black uppercase tracking-widest leading-none">Stats</span>
                    </button>
                    <button
                        onClick={() => router.push('/goals')}
                        className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${pathname === '/goals' ? 'text-emerald-500 bg-emerald-500/10' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'}`}
                    >
                        <Crosshair size={20} />
                        <span className="text-[9px] font-black uppercase tracking-widest leading-none">Goals</span>
                    </button>
                    <button
                        onClick={() => router.push('/history')}
                        className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${pathname === '/history' ? 'text-emerald-500 bg-emerald-500/10' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'}`}
                    >
                        <History size={20} />
                        <span className="text-[9px] font-black uppercase tracking-widest leading-none">Log</span>
                    </button>
                    <button
                        onClick={() => router.push('/settings')}
                        className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all ${pathname === '/settings' ? 'text-emerald-500 bg-emerald-500/10' : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'}`}
                    >
                        <Settings size={20} />
                        <span className="text-[9px] font-black uppercase tracking-widest leading-none">Config</span>
                    </button>
                </nav>
            </div>
        </div>
    );
}

// Minimal icons to satisfy imports
const LayoutDashboard = ({ className, size, onClick }: any) => <div onClick={onClick} className={className}><Terminal size={size} /></div>;

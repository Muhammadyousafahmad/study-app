"use client";
import { Activity, Loader2, Mail, Lock, ArrowRight, Terminal } from "lucide-react";
import { useState, useEffect, Suspense } from "react";
import { authApi } from "@/lib/api/auth/auth.api";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const router = useRouter();
    const searchParams = useSearchParams();

    useEffect(() => {
        if (searchParams.get("registered") === "true") {
            setSuccessMessage("Account created successfully. Please authenticate.");
        }
    }, [searchParams]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        setSuccessMessage("");

        try {
            const data = await authApi.login(email, password);
            localStorage.setItem("token", data.access_token);
            // Additionally store token in cookie for Edge Middleware access
            document.cookie = `access_token=${data.access_token}; path=/; max-age=86400; SameSite=Lax`;
            setSuccessMessage("Authentication successful. Initializing workspace...");
            setTimeout(() => {
                router.push("/dashboard");
            }, 1000);
        } catch (err: any) {
            setError(err.message || "Failed to authenticate session.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700 px-2 sm:px-0">
            {/* The Glass Container */}
            <div className="bg-white/80 dark:bg-zinc-900/80 border border-emerald-500/10 dark:border-emerald-500/20 backdrop-blur-2xl rounded-[1.5rem] sm:rounded-[2rem] p-6 sm:p-10 shadow-[0_0_50px_rgba(16,185,129,0.05)] dark:shadow-[0_0_50px_rgba(16,185,129,0.15)]">
                <div className="flex flex-col items-center mb-8 sm:mb-10">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-2xl mb-4 sm:mb-5 flex items-center justify-center shadow-lg shadow-emerald-500/30 font-bold">
                        <Activity className="text-white dark:text-zinc-950" size={24} strokeWidth={3} />
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight text-center">DevPulse</h2>
                    <p className="text-slate-500 dark:text-zinc-400 text-xs sm:text-sm mt-2 font-mono text-center flex items-center gap-2">
                        <Terminal size={14} className="text-emerald-500" /> Resume your flow state
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {successMessage && (
                        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 rounded-xl text-sm font-mono flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                            <span className="w-2 h-2 rounded-sm bg-emerald-500 animate-pulse"></span>
                            {successMessage}
                        </div>
                    )}
                    {error && (
                        <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 rounded-xl text-sm font-mono flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                            <span className="w-2 h-2 rounded-sm bg-red-500"></span>
                            {error}
                        </div>
                    )}

                    <div className="space-y-1">
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-400 dark:text-zinc-500 group-focus-within:text-emerald-500 transition-colors">
                                <Mail size={18} />
                            </div>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="developer@workspace.local"
                                className="w-full bg-slate-50 dark:bg-zinc-950/80 border border-slate-200 dark:border-zinc-800 rounded-xl py-3.5 pl-11 pr-4 text-slate-900 dark:text-zinc-200 placeholder-slate-400 dark:placeholder-zinc-600 focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition-all shadow-inner font-mono text-sm"
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-400 dark:text-zinc-500 group-focus-within:text-emerald-500 transition-colors">
                                <Lock size={18} />
                            </div>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="••••••••"
                                className="w-full bg-slate-50 dark:bg-zinc-950/80 border border-slate-200 dark:border-zinc-800 rounded-xl py-3.5 pl-11 pr-4 text-slate-900 dark:text-zinc-200 placeholder-slate-400 dark:placeholder-zinc-600 focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition-all shadow-inner"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-2 font-mono text-xs">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" className="rounded border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900/50 text-emerald-500 focus:ring-emerald-500/50 focus:ring-offset-0 transition-all cursor-pointer" />
                            <span className="text-slate-500 dark:text-zinc-500 hover:text-slate-800 dark:hover:text-zinc-300">Preserve_Session</span>
                        </label>
                        <a href="#" className="font-medium text-emerald-600 dark:text-emerald-500 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">sudo reset_pw</a>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="group w-full bg-emerald-500 hover:bg-emerald-600 text-white dark:text-zinc-950 font-bold py-3.5 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="animate-spin text-white dark:text-zinc-950" size={18} />
                                CONNECTING...
                            </>
                        ) : (
                            <>
                                INITIALIZE <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>
            </div>

            <div className="mt-8 text-center text-slate-500 dark:text-zinc-500 text-sm font-mono">
                No active profile?{" "}
                <Link href="/register" className="text-emerald-600 dark:text-emerald-500 font-semibold hover:text-emerald-500 dark:hover:text-emerald-400 hover:underline underline-offset-4 transition-all">
                    Compile a new one
                </Link>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <div className="relative flex items-center justify-center min-h-screen bg-slate-50 dark:bg-zinc-950 font-sans selection:bg-emerald-500/30 p-4 overflow-hidden transition-colors duration-300">
            {/* Ambient Background Elements */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-emerald-500/10 dark:bg-emerald-900/10 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-400/10 dark:bg-cyan-900/10 rounded-full blur-[100px] pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-emerald-400/10 dark:bg-emerald-950/20 rounded-full blur-[100px] pointer-events-none"></div>

            {/* Grid overlay for code vibe */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.05)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none"></div>

            <Suspense fallback={
                <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-500 z-10 font-mono">
                    <Loader2 className="animate-spin" size={24} />
                    <span className="font-medium">Loading dependencies...</span>
                </div>
            }>
                <LoginForm />
            </Suspense>
        </div>
    );
}
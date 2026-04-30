"use client";
import { ArrowRight, Loader2, Mail, Lock, Activity, Terminal, Code2, Database, UserPlus } from "lucide-react";
import { useState } from "react";
import { authApi } from "@/lib/api/auth/auth.api";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            await authApi.register(name, email, password);
            router.push("/login?registered=true");
        } catch (err: any) {
            setError(err.message || "Failed to initialize account.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-sans selection:bg-emerald-500/30 transition-colors duration-300">
            {/* Left Side: Hacker Terminal Visual */}
            <div className="relative hidden lg:flex w-1/2 overflow-hidden justify-center items-center border-r border-slate-200 dark:border-zinc-800/50 bg-slate-100 dark:bg-zinc-950">
                {/* Dynamic animated gradients */}
                <div className="absolute top-0 -left-1/4 w-[150%] h-[150%] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-100 dark:from-emerald-900/20 via-slate-50 dark:via-zinc-950 to-slate-50 dark:to-zinc-950 -z-10 animate-pulse" style={{ animationDuration: '8s' }}></div>
                <div className="absolute bottom-0 -right-1/4 w-[120%] h-[120%] bg-[radial-gradient(circle_at_bottom,_var(--tw-gradient-stops))] from-cyan-100 dark:from-cyan-900/10 via-transparent to-transparent -z-10"></div>

                {/* Code Grid */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.05)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:2rem_2rem] border-r border-slate-200 dark:border-zinc-900 pointer-events-none"></div>

                <div className="absolute top-12 left-12 flex items-center gap-3">
                    <div className="bg-gradient-to-tr from-emerald-500 to-cyan-500 p-2.5 rounded-xl text-white dark:text-zinc-950 shadow-lg shadow-emerald-500/20">
                        <Activity size={24} strokeWidth={3} />
                    </div>
                    <span className="text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-cyan-600 dark:from-emerald-400 dark:to-cyan-400">DevPulse</span>
                </div>

                <div className="z-10 max-w-lg p-12 backdrop-blur-md bg-white/70 dark:bg-zinc-950/50 border border-emerald-500/10 dark:border-emerald-500/20 rounded-3xl shadow-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-mono mb-6">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        V 2.0.4 ACTIVE
                    </div>

                    <h1 className="text-5xl font-extrabold mb-6 leading-tight tracking-tight text-slate-900 dark:text-white">
                        Quantify your <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-cyan-600 dark:from-emerald-400 dark:to-cyan-400 font-mono">_deep_work()</span>
                    </h1>
                    <p className="text-lg text-slate-600 dark:text-zinc-400 mb-10 leading-relaxed">
                        Track every line of code, log your study modules, and maintain your peak flow state. The ultimate dashboard for serious developers.
                    </p>

                    <ul className="space-y-5 font-mono text-sm">
                        {[
                            { text: "Log multi-language commits", icon: Code2 },
                            { text: "Analyze productivity heatmaps", icon: Database },
                            { text: "Achieve uninterrupted flow state", icon: Terminal }
                        ].map((feature, idx) => (
                            <li key={idx} className="flex items-center gap-4 text-slate-700 dark:text-zinc-300">
                                <div className="p-2 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-emerald-600 dark:text-emerald-400">
                                    <feature.icon size={18} />
                                </div>
                                <span>{feature.text}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Right Side: The Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 md:p-12 relative z-10 mt-[-5vh] lg:mt-0">
                <div className="w-full max-w-md">
                    <div className="mb-8 flex flex-col sm:mb-10 text-center lg:text-left">
                        {/* Mobile Branding */}
                        <div className="lg:hidden flex justify-center items-center gap-2 mb-8">
                            <div className="bg-gradient-to-tr from-emerald-500 to-cyan-500 p-2 rounded-xl text-white dark:text-zinc-950 shadow-lg shadow-emerald-500/20">
                                <Activity size={20} strokeWidth={3} />
                            </div>
                            <span className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">DevPulse</span>
                        </div>

                        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 sm:mb-3 text-slate-900 dark:text-white">Initialize Account</h2>
                        <p className="text-sm sm:text-base text-slate-500 dark:text-zinc-400 font-mono text-[13px] flex items-center justify-center lg:justify-start gap-2">
                            <Terminal size={14} className="text-emerald-600 dark:text-emerald-500" />
                            Create your developer profile
                        </p>
                    </div>

                    <form className="space-y-5" onSubmit={handleSubmit}>
                        {error && (
                            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 rounded-xl text-sm font-mono flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                                <span className="w-2 h-2 rounded-sm bg-red-500"></span>
                                {error}
                            </div>
                        )}

                        <div className="space-y-1">
                            <label className="text-xs font-mono text-slate-500 dark:text-zinc-400 ml-1 uppercase">Sys_User.Name</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-400 dark:text-zinc-600 group-focus-within:text-emerald-600 dark:group-focus-within:text-emerald-500 transition-colors">
                                    <UserPlus size={18} />
                                </div>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    className="w-full bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl py-3.5 pl-11 pr-4 text-slate-900 dark:text-zinc-200 placeholder-slate-400 dark:placeholder-zinc-600 focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition-all shadow-inner font-mono text-sm"
                                    placeholder="John Doe"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-mono text-slate-500 dark:text-zinc-400 ml-1 uppercase">Sys_User.Email</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-400 dark:text-zinc-600 group-focus-within:text-emerald-600 dark:group-focus-within:text-emerald-500 transition-colors">
                                    <Mail size={18} />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="w-full bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl py-3.5 pl-11 pr-4 text-slate-900 dark:text-zinc-200 placeholder-slate-400 dark:placeholder-zinc-600 focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition-all shadow-inner font-mono text-sm"
                                    placeholder="dev@workspace.local"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-mono text-slate-500 dark:text-zinc-400 ml-1 uppercase">Sys_User.Auth_Key</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-400 dark:text-zinc-600 group-focus-within:text-emerald-600 dark:group-focus-within:text-emerald-500 transition-colors">
                                    <Lock size={18} />
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="w-full bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl py-3.5 pl-11 pr-4 text-slate-900 dark:text-zinc-200 placeholder-slate-400 dark:placeholder-zinc-600 focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition-all shadow-inner"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="group w-full bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-slate-800 dark:hover:bg-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed mt-2 border border-slate-900/10 dark:border-white/10"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="animate-spin text-white dark:text-zinc-950" size={18} />
                                    Compiling...
                                </>
                            ) : (
                                <>
                                    EXECUTE / REGISTER <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="text-center text-slate-500 dark:text-zinc-500 mt-8 text-sm font-mono">
                        Profile exists?{" "}
                        <Link href="/login" className="text-emerald-600 dark:text-emerald-500 font-semibold hover:text-emerald-500 dark:hover:text-emerald-400 hover:underline underline-offset-4 transition-all">
                            Initialize Login Session
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
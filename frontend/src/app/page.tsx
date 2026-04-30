"use client";
import Link from "next/link";
import {
  Activity, ArrowRight, Terminal, Clock, Target, BarChart3,
  Flame, Zap, Shield, Play, History,
  ChevronDown, Crosshair, TrendingUp, Brain, Sun, Moon
} from "lucide-react";
import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { useTheme } from "next-themes";

// Animated counter hook
function useCounter(end: number, duration: number = 2000, startOnView: boolean = true) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref as any, { once: true });

  useEffect(() => {
    if (!startOnView || inView) {
      let start = 0;
      const step = end / (duration / 16);
      const timer = setInterval(() => {
        start += step;
        if (start >= end) {
          setCount(end);
          clearInterval(timer);
        } else {
          setCount(Math.floor(start));
        }
      }, 16);
      return () => clearInterval(timer);
    }
  }, [inView, end, duration, startOnView]);

  return { count, ref };
}

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }
  }),
};

const features = [
  {
    icon: Play,
    title: "Real-Time Engine",
    description: "Track your study sessions with a live timer. Start, pause, and log sessions tied to specific subjects instantly.",
    color: "#10b981",
  },
  {
    icon: BarChart3,
    title: "Deep Analytics",
    description: "Visualize your weekly progress with detailed charts and subject-level breakdowns to identify patterns.",
    color: "#06b6d4",
  },
  {
    icon: Crosshair,
    title: "Smart Goals",
    description: "Set custom targets per subject with deadlines. The dashboard dynamically shows your priority milestone.",
    color: "#8b5cf6",
  },
  {
    icon: Flame,
    title: "Streak Tracking",
    description: "Build and maintain daily study streaks. Never break the chain — your consistency is your competitive edge.",
    color: "#f97316",
  },
  {
    icon: History,
    title: "Session Archive",
    description: "Browse complete session history with filters by date, subject, and search. Every session is logged.",
    color: "#ec4899",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description: "Your data stays yours. JWT-secured authentication, encrypted passwords, and full account control.",
    color: "#64748b",
  },
];

const steps = [
  {
    number: "01",
    title: "Create Your Profile",
    description: "Register in seconds. Set up your subjects and daily targets to begin.",
    icon: Terminal,
  },
  {
    number: "02",
    title: "Track Your Sessions",
    description: "Select a subject, launch the engine, and watch your time compound in real-time.",
    icon: Clock,
  },
  {
    number: "03",
    title: "Analyze & Grow",
    description: "Review your analytics, hit your goals, and watch your streaks transform your habits.",
    icon: TrendingUp,
  },
];

export default function Home() {
  const featuresRef = useRef(null);
  const featuresInView = useInView(featuresRef, { once: true, margin: "-100px" });
  const stepsRef = useRef(null);
  const stepsInView = useInView(stepsRef, { once: true, margin: "-100px" });

  const stat1 = useCounter(1200, 2000);
  const stat2 = useCounter(50000, 2500);
  const stat3 = useCounter(98, 1500);

  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 transition-colors duration-300 overflow-x-hidden">

      {/* ═════════════════════════════════════ */}
      {/* ─── HERO SECTION ─── */}
      {/* ═════════════════════════════════════ */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden">
        {/* ── Dynamic Ambient Background ── */}

        {/* Deep background color layer */}
        <div className="absolute inset-0 bg-slate-50 dark:bg-zinc-950" />

        {/* Massive animated glowing blobs */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
            rotate: [0, 90, 0]
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-emerald-500/30 dark:bg-emerald-900/40 rounded-full blur-[120px] pointer-events-none mix-blend-multiply dark:mix-blend-screen"
        />
        <motion.div
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.2, 0.4, 0.2],
            rotate: [0, -90, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-1/4 right-1/4 w-[700px] h-[700px] bg-cyan-500/30 dark:bg-cyan-900/30 rounded-full blur-[150px] pointer-events-none mix-blend-multiply dark:mix-blend-screen"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.1, 0.3, 0.1],
            x: [0, 100, 0],
            y: [0, 50, 0]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-500/20 dark:bg-violet-900/30 rounded-full blur-[150px] pointer-events-none mix-blend-multiply dark:mix-blend-screen"
        />

        {/* Cyberpunk Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.05)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,#000_20%,transparent_100%)] pointer-events-none" />

        {/* Animated Scanline / Radar Sweep Effect */}
        <motion.div
          animate={{
            y: ['-100%', '200%']
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent pointer-events-none blur-sm"
        />

        {/* Particles */}
        <div className="absolute inset-0 pointer-events-none">
          {mounted && [...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              initial={{
                y: Math.random() * 1000,
                x: Math.random() * 1000,
                scale: Math.random() * 0.5 + 0.5,
                opacity: Math.random() * 0.5 + 0.2
              }}
              animate={{
                y: [null, Math.random() * -500],
                opacity: [null, 0]
              }}
              transition={{
                duration: Math.random() * 10 + 10,
                repeat: Infinity,
                ease: "linear"
              }}
              className="absolute w-1.5 h-1.5 rounded-full bg-emerald-500/40 dark:bg-emerald-400/30 blur-[1px]"
              style={{
                left: `${Math.random() * 100}%`,
                bottom: "-10%"
              }}
            />
          ))}
        </div>

        {/* Nav Bar */}
        <motion.nav
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-6 sm:px-12 py-6"
        >
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-emerald-500 to-cyan-500 p-2 rounded-xl text-white shadow-lg shadow-emerald-500/20">
              <Activity size={20} strokeWidth={2.5} />
            </div>
            <span className="font-black text-sm uppercase tracking-widest">DevPulse</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            {mounted && (
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="relative p-2.5 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-slate-200/50 dark:hover:bg-zinc-900 transition-colors focus:outline-none"
              >
                <Sun size={18} className="rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon size={18} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              </button>
            )}
            <Link
              href="/login"
              className="px-4 sm:px-5 py-2 text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="px-5 py-2.5 bg-emerald-500 text-white text-xs font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all"
            >
              Sign Up
            </Link>
          </div>
        </motion.nav>

        {/* Hero Content */}
        <div className="z-10 text-center max-w-4xl mx-auto space-y-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex justify-center mb-8"
          >
            <div className="relative">
              <div className="bg-gradient-to-tr from-emerald-500 to-cyan-500 p-5 rounded-3xl text-white shadow-2xl shadow-emerald-500/30">
                <Activity size={48} strokeWidth={2.5} />
              </div>
              <motion.div
                animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ repeat: Infinity, duration: 2.5 }}
                className="absolute inset-0 bg-gradient-to-tr from-emerald-500 to-cyan-500 rounded-3xl -z-10"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-widest"
          >
            <Zap size={12} />
            Built for Developers & Learners
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight leading-[1.1]"
          >
            Turn Study Hours Into{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 via-cyan-500 to-emerald-500 bg-[size:200%] animate-[gradient_3s_ease_infinite]">
              Measurable Growth
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-lg sm:text-xl text-slate-500 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed"
          >
            DevPulse is the real-time study tracker that helps you build unbreakable streaks,
            hit custom goals, and visualize your progress with deep analytics — all in a
            sleek, developer-first interface.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link
              href="/register"
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold rounded-2xl flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_40px_rgba(16,185,129,0.5)] transition-all group text-sm"
            >
              <Terminal size={18} />
              Get Started — It&apos;s Free
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:bg-slate-100 dark:hover:bg-zinc-800 font-bold rounded-2xl flex items-center justify-center transition-all text-sm"
            >
              I Have an Account
            </Link>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-10 flex flex-col items-center gap-2"
        >
          <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest">Scroll to explore</span>
          <motion.div animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>
            <ChevronDown size={16} className="text-zinc-400" />
          </motion.div>
        </motion.div>
      </section>



      {/* ═════════════════════════════════════ */}
      {/* ─── FEATURES SECTION ─── */}
      {/* ═════════════════════════════════════ */}
      <section ref={featuresRef} className="relative py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="hidden"
            animate={featuresInView ? "visible" : "hidden"}
            variants={fadeUp}
            className="text-center mb-20"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-600 dark:text-cyan-400 text-[10px] font-bold uppercase tracking-widest mb-6">
              <Brain size={12} />
              Core Capabilities
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4">
              Everything You Need to{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-cyan-500">
                Level Up
              </span>
            </h2>
            <p className="text-slate-500 dark:text-zinc-400 max-w-xl mx-auto text-sm sm:text-base">
              DevPulse combines powerful tracking tools with beautiful analytics to keep you focused and progressing every day.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial="hidden"
                animate={featuresInView ? "visible" : "hidden"}
                custom={i}
                variants={fadeUp}
                className="group relative bg-white dark:bg-zinc-900/60 rounded-3xl border border-slate-200 dark:border-zinc-800/80 p-8 hover:border-slate-300 dark:hover:border-zinc-700 transition-all hover:shadow-xl hover:shadow-slate-100 dark:hover:shadow-zinc-900/50 hover:-translate-y-1"
              >
                <div
                  className="p-3 rounded-2xl w-fit mb-5 transition-transform group-hover:scale-110"
                  style={{ backgroundColor: `${feature.color}15`, color: feature.color }}
                >
                  <feature.icon size={24} />
                </div>
                <h3 className="text-sm font-black uppercase tracking-widest mb-3">{feature.title}</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">{feature.description}</p>

                {/* Hover glow */}
                <div
                  className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                  style={{ boxShadow: `inset 0 0 40px ${feature.color}08` }}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════════════════════════════════ */}
      {/* ─── HOW IT WORKS ─── */}
      {/* ═════════════════════════════════════ */}
      <section ref={stepsRef} className="relative py-32 px-6 bg-slate-100/50 dark:bg-zinc-900/30">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial="hidden"
            animate={stepsInView ? "visible" : "hidden"}
            variants={fadeUp}
            className="text-center mb-20"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-violet-500/10 border border-violet-500/20 rounded-full text-violet-600 dark:text-violet-400 text-[10px] font-bold uppercase tracking-widest mb-6">
              <Target size={12} />
              How It Works
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4">
              Three Steps to{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-purple-500">
                Consistency
              </span>
            </h2>
            <p className="text-slate-500 dark:text-zinc-400 max-w-lg mx-auto text-sm sm:text-base">
              Get set up in minutes and start building your daily study habit right away.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial="hidden"
                animate={stepsInView ? "visible" : "hidden"}
                custom={i}
                variants={fadeUp}
                className="relative text-center"
              >
                <div className="relative flex justify-center mb-6">
                  <div className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-slate-200 dark:border-zinc-800 shadow-lg">
                    <step.icon size={32} className="text-emerald-500" />
                  </div>
                  <span className="absolute -top-3 -right-2 bg-emerald-500 text-white text-[10px] font-black px-2.5 py-1 rounded-lg shadow-lg shadow-emerald-500/20">
                    {step.number}
                  </span>
                </div>
                <h3 className="text-sm font-black uppercase tracking-widest mb-3">{step.title}</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed max-w-xs mx-auto">{step.description}</p>

                {/* Connector Line */}
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-12 left-[60%] w-[80%] border-t-2 border-dashed border-slate-200 dark:border-zinc-800 pointer-events-none" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════════════════════════════════ */}
      {/* ─── STATS SECTION ─── */}
      {/* ═════════════════════════════════════ */}
      <section className="relative py-32 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { ref: stat1.ref, count: stat1.count, suffix: "+", label: "Active Learners", color: "#10b981" },
              { ref: stat2.ref, count: stat2.count, suffix: "+", label: "Sessions Tracked", color: "#06b6d4" },
              { ref: stat3.ref, count: stat3.count, suffix: "%", label: "Goal Completion Rate", color: "#8b5cf6" },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
                className="p-8 rounded-3xl bg-white dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800/80"
              >
                <p className="text-4xl sm:text-5xl font-black tabular-nums" style={{ color: stat.color }}>
                  <span ref={stat.ref}>{stat.count.toLocaleString()}</span>{stat.suffix}
                </p>
                <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mt-3">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════════════════════════════════ */}
      {/* ─── CTA SECTION ─── */}
      {/* ═════════════════════════════════════ */}
      <section className="relative py-32 px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="max-w-3xl mx-auto text-center"
        >
          <div className="bg-gradient-to-br from-emerald-500/10 via-cyan-500/5 to-violet-500/10 dark:from-emerald-500/5 dark:via-cyan-500/5 dark:to-violet-500/5 rounded-[32px] border border-emerald-500/20 p-12 sm:p-16"
          >
            <div className="flex justify-center mb-6">
              <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500">
                <Zap size={28} />
              </div>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
              Ready to Track Your Progress?
            </h2>
            <p className="text-sm text-slate-500 dark:text-zinc-400 max-w-md mx-auto mb-8 leading-relaxed">
              Join learners who use DevPulse to build consistent study habits and achieve their goals, one session at a time.
            </p>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_40px_rgba(16,185,129,0.5)] transition-all group text-sm"
            >
              <Terminal size={18} />
              Create Your Free Account
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ═════════════════════════════════════ */}
      {/* ─── FOOTER ─── */}
      {/* ═════════════════════════════════════ */}
      <footer className="border-t border-slate-200 dark:border-zinc-800/80 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-emerald-500 to-cyan-500 p-1.5 rounded-lg text-white">
              <Activity size={14} />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">DevPulse</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/login" className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              Login
            </Link>
            <Link href="/register" className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
              Register
            </Link>
          </div>
          <p className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest">
            © {new Date().getFullYear()} DevPulse. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

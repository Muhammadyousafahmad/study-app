"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid } from 'recharts';
import { motion } from 'framer-motion';

interface SubjectChartProps {
    name: string;
    color: string;
    totalMinutes: number;
    sessions: number;
}

export default function SubjectAnalyticsCard({ name, color, totalMinutes, sessions }: SubjectChartProps) {
    // Generate some mock history data if needed or just show the metric
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    const timeDisplay = h > 0 ? `${h}h ${m}m` : `${m}m`;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white dark:bg-zinc-900/60 p-6 rounded-3xl border border-slate-200 dark:border-zinc-800/80 shadow-sm grow"
        >
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="font-black text-lg text-zinc-900 dark:text-zinc-100">{name}</h3>
                    <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">{sessions} Focus Sessions</p>
                </div>
                <div className="text-right">
                    <span className="text-2xl font-black tabular-nums" style={{ color }}>{timeDisplay}</span>
                </div>
            </div>

            <div className="h-2 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden mb-6">
                <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: '75%' }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full"
                    style={{ backgroundColor: color }}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-950/40 border border-slate-100 dark:border-zinc-800/50">
                    <p className="text-[8px] font-mono text-zinc-500 uppercase mb-1">Efficiency</p>
                    <p className="text-sm font-bold text-emerald-500">OPTIMAL</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-950/40 border border-slate-100 dark:border-zinc-800/50">
                    <p className="text-[8px] font-mono text-zinc-500 uppercase mb-1">Total Mins</p>
                    <p className="text-sm font-bold">{totalMinutes}</p>
                </div>
            </div>
        </motion.div>
    );
}

"use client";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    Cell,
    Line,
    ComposedChart,
} from "recharts";
import { motion } from "framer-motion";
import { Trophy, TrendingUp } from "lucide-react";

interface ChartData {
    day: string;
    minutes: number;
}

export default function WeeklyChart({ data }: { data: ChartData[] }) {
    // Find the most productive day
    const topDay = [...data].sort((a, b) => b.minutes - a.minutes)[0];

    // Convert minutes to hours for tooltips and calculations
    const formatYAxis = (value: number) => {
        if (value === 0) return "0h";
        return `${(value / 60).toFixed(1)}h`;
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/60 dark:bg-zinc-900/60 border border-slate-200 dark:border-zinc-800/80 backdrop-blur-md p-6 rounded-2xl shadow-sm space-y-6"
        >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 dark:border-zinc-800 pb-4">
                <div>
                    <h2 className="text-sm font-mono text-slate-500 dark:text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                        <TrendingUp size={16} className="text-emerald-500" />
                        Weekly Neural Focus Velocity (7D)
                    </h2>
                </div>

                {topDay && topDay.minutes > 0 && (
                    <motion.div
                        initial={{ x: 20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                    >
                        <Trophy size={14} />
                        <span className="text-xs font-bold uppercase tracking-tight">
                            Peak Performance: {topDay.day} ({Math.floor(topDay.minutes / 60)}h {topDay.minutes % 60}m)
                        </span>
                    </motion.div>
                )}
            </div>

            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={256}>
                    <ComposedChart data={data} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                        <XAxis
                            dataKey="day"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'currentColor', opacity: 0.5, fontSize: 12 }}
                            dy={10}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'currentColor', opacity: 0.4, fontSize: 10 }}
                            tickFormatter={formatYAxis}
                        />
                        <Tooltip
                            cursor={{ fill: 'rgba(16, 185, 129, 0.05)' }}
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    const mins = payload[0].value as number;
                                    return (
                                        <div className="bg-zinc-950/90 border border-emerald-500/20 backdrop-blur-md p-3 rounded-xl shadow-2xl">
                                            <p className="text-[10px] font-mono text-emerald-500 uppercase mb-1">{payload[0].payload.day}</p>
                                            <p className="text-xl font-black text-white">
                                                {Math.floor(mins / 60)}h {mins % 60}m
                                            </p>
                                            <p className="text-[10px] text-zinc-400 mt-1">{mins} total focus minutes</p>
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <Bar
                            dataKey="minutes"
                            radius={[6, 6, 0, 0]}
                            barSize={32}
                            animationDuration={1500}
                        >
                            {data.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={entry.minutes === topDay.minutes ? '#10b981' : '#10b98133'}
                                />
                            ))}
                        </Bar>
                        <Line
                            type="monotone"
                            dataKey="minutes"
                            stroke="#06b6d4"
                            strokeWidth={3}
                            dot={{ fill: '#06b6d4', strokeWidth: 2, r: 4, stroke: '#fff' }}
                            activeDot={{ r: 6, strokeWidth: 0 }}
                            animationDuration={2000}
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </motion.div>
    );
}
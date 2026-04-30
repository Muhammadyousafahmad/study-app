"use client";
import {
    User, Mail, Lock, Shield, Globe, Clock, Target,
    Save, Loader2, CheckCircle2, AlertTriangle,
    Sun, Moon, Trash2, LogOut, Eye, EyeOff, Settings
} from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { settingsApi, UserProfile } from "@/lib/api/settings";
import { useSession } from "@/context/SessionContext";

type SettingsTab = "profile" | "preferences" | "security" | "danger";

interface Toast {
    message: string;
    type: "success" | "error";
}

export default function SettingsPage() {
    const router = useRouter();
    const { theme, setTheme } = useTheme();
    const { userData, refreshData } = useSession();

    const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [toast, setToast] = useState<Toast | null>(null);

    // Profile state
    const [profileData, setProfileData] = useState<UserProfile | null>(null);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");

    // Preferences state
    const [dailyGoalMin, setDailyGoalMin] = useState(120);
    const [weeklyGoalMin, setWeeklyGoalMin] = useState(600);
    const [timezone, setTimezone] = useState("UTC");

    // Security state
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrentPw, setShowCurrentPw] = useState(false);
    const [showNewPw, setShowNewPw] = useState(false);

    // Danger zone state
    const [deletePassword, setDeletePassword] = useState("");
    const [deleteConfirmText, setDeleteConfirmText] = useState("");
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const showToast = (message: string, type: "success" | "error") => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 4000);
    };

    useEffect(() => {
        settingsApi.getFullProfile().then((data) => {
            setProfileData(data);
            setName(data.name);
            setEmail(data.email);
            setDailyGoalMin(data.profile.dailyGoalMin);
            setWeeklyGoalMin(data.profile.weeklyGoalMin);
            setTimezone(data.profile.timezone);
            setIsLoading(false);
        }).catch(() => setIsLoading(false));
    }, []);

    const handleSaveProfile = async () => {
        setIsSaving(true);
        try {
            await settingsApi.updateProfile({ name, email });
            await refreshData();
            showToast("Profile updated successfully", "success");
        } catch (e: any) {
            showToast(e.message || "Failed to update profile", "error");
        } finally {
            setIsSaving(false);
        }
    };

    const handleSavePreferences = async () => {
        setIsSaving(true);
        try {
            await settingsApi.updatePreferences({ dailyGoalMin, weeklyGoalMin, timezone });
            showToast("Preferences saved successfully", "success");
        } catch (e: any) {
            showToast(e.message || "Failed to save preferences", "error");
        } finally {
            setIsSaving(false);
        }
    };

    const handleChangePassword = async () => {
        if (newPassword !== confirmPassword) {
            showToast("New passwords do not match", "error");
            return;
        }
        if (newPassword.length < 6) {
            showToast("Password must be at least 6 characters", "error");
            return;
        }
        setIsSaving(true);
        try {
            await settingsApi.changePassword(currentPassword, newPassword);
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            showToast("Password changed successfully", "success");
        } catch (e: any) {
            showToast(e.message || "Failed to change password", "error");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (deleteConfirmText !== "DELETE") {
            showToast("Type DELETE to confirm", "error");
            return;
        }
        setIsSaving(true);
        try {
            await settingsApi.deleteAccount(deletePassword);
            localStorage.removeItem("token");
            document.cookie = "access_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
            router.push("/");
        } catch (e: any) {
            showToast(e.message || "Failed to delete account", "error");
            setIsSaving(false);
        }
    };

    const tabs: { key: SettingsTab; label: string; icon: any; color: string }[] = [
        { key: "profile", label: "Profile", icon: User, color: "#10b981" },
        { key: "preferences", label: "Study Prefs", icon: Target, color: "#06b6d4" },
        { key: "security", label: "Security", icon: Shield, color: "#8b5cf6" },
        { key: "danger", label: "Danger Zone", icon: AlertTriangle, color: "#ef4444" },
    ];

    const commonTimezones = [
        "UTC", "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles",
        "Europe/London", "Europe/Paris", "Europe/Berlin", "Asia/Tokyo", "Asia/Shanghai",
        "Asia/Kolkata", "Asia/Karachi", "Asia/Dubai", "Australia/Sydney", "Pacific/Auckland",
    ];

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <Loader2 className="text-emerald-500 animate-spin" size={32} />
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-8 space-y-8 pb-32">
            {/* Toast Notification */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, x: "-50%" }}
                        animate={{ opacity: 1, y: 0, x: "-50%" }}
                        exit={{ opacity: 0, y: -20, x: "-50%" }}
                        className={`fixed top-6 left-1/2 z-50 flex items-center gap-2 px-6 py-3 rounded-2xl shadow-2xl border text-xs font-bold uppercase tracking-wider ${toast.type === "success"
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
                            : "bg-red-500/10 border-red-500/30 text-red-500"
                            }`}
                    >
                        {toast.type === "success" ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                        {toast.message}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Page Header */}
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="p-3 rounded-2xl bg-zinc-500/10 text-zinc-500">
                        <Settings size={24} />
                    </div>
                    <div>
                        <h1 className="text-xl font-black uppercase tracking-widest text-zinc-900 dark:text-zinc-100 italic">
                            System <span className="text-emerald-500">Config</span>
                        </h1>
                        <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest mt-1">
                            Operator profile & system preferences
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest hidden sm:block">
                        Member since {profileData?.createdAt ? new Date(profileData.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "—"}
                    </span>
                </div>
            </header>

            {/* Tab Navigation */}
            <div className="flex flex-wrap gap-2">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all ${activeTab === tab.key
                            ? "text-white shadow-lg"
                            : "bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
                            }`}
                        style={activeTab === tab.key ? { backgroundColor: tab.color, boxShadow: `0 10px 30px ${tab.color}33` } : {}}
                    >
                        <tab.icon size={14} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
                {/* ─── PROFILE TAB ─── */}
                {activeTab === "profile" && (
                    <motion.div
                        key="profile"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-6"
                    >
                        {/* Avatar & Identity */}
                        <div className="bg-white dark:bg-zinc-900/60 rounded-3xl border border-slate-200 dark:border-zinc-800/80 p-6 sm:p-8">
                            <div className="flex items-center gap-6 mb-8">
                                <div className="h-20 w-20 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-emerald-500/20 shrink-0">
                                    {name ? name[0].toUpperCase() : "U"}
                                </div>
                                <div className="min-w-0">
                                    <h2 className="text-lg font-black text-zinc-900 dark:text-zinc-100 truncate">{name || "User"}</h2>
                                    <p className="text-xs font-mono text-zinc-400 truncate">{email}</p>
                                    <div className="flex items-center gap-1.5 mt-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        <span className="text-[9px] font-mono text-emerald-500 uppercase tracking-widest">Active Operator</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-5">
                                <div>
                                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2 block">
                                        <User size={10} className="inline mr-1" /> Display Name
                                    </label>
                                    <input
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full bg-slate-50 dark:bg-zinc-800/50 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-emerald-500 transition-colors"
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2 block">
                                        <Mail size={10} className="inline mr-1" /> Email Address
                                    </label>
                                    <input
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        type="email"
                                        className="w-full bg-slate-50 dark:bg-zinc-800/50 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-emerald-500 transition-colors"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end mt-6">
                                <button
                                    onClick={handleSaveProfile}
                                    disabled={isSaving}
                                    className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all disabled:opacity-50"
                                >
                                    {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                                    Save Profile
                                </button>
                            </div>
                        </div>

                        {/* Appearance */}
                        <div className="bg-white dark:bg-zinc-900/60 rounded-3xl border border-slate-200 dark:border-zinc-800/80 p-6 sm:p-8">
                            <h3 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-6 flex items-center gap-2">
                                <Sun size={14} className="text-yellow-500" />
                                Appearance
                            </h3>
                            <div className="flex gap-4">
                                <button
                                    onClick={() => setTheme("light")}
                                    className={`flex-1 flex flex-col items-center gap-3 p-6 rounded-2xl border-2 transition-all ${theme === "light"
                                        ? "border-emerald-500 bg-emerald-500/5 shadow-lg shadow-emerald-500/10"
                                        : "border-slate-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                                        }`}
                                >
                                    <div className="p-3 rounded-xl bg-yellow-500/10">
                                        <Sun size={24} className="text-yellow-500" />
                                    </div>
                                    <span className="text-xs font-bold uppercase tracking-wider">Light</span>
                                    {theme === "light" && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
                                </button>
                                <button
                                    onClick={() => setTheme("dark")}
                                    className={`flex-1 flex flex-col items-center gap-3 p-6 rounded-2xl border-2 transition-all ${theme === "dark"
                                        ? "border-emerald-500 bg-emerald-500/5 shadow-lg shadow-emerald-500/10"
                                        : "border-slate-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                                        }`}
                                >
                                    <div className="p-3 rounded-xl bg-violet-500/10">
                                        <Moon size={24} className="text-violet-500" />
                                    </div>
                                    <span className="text-xs font-bold uppercase tracking-wider">Dark</span>
                                    {theme === "dark" && <div className="w-2 h-2 rounded-full bg-emerald-500" />}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* ─── PREFERENCES TAB ─── */}
                {activeTab === "preferences" && (
                    <motion.div
                        key="preferences"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-6"
                    >
                        <div className="bg-white dark:bg-zinc-900/60 rounded-3xl border border-slate-200 dark:border-zinc-800/80 p-6 sm:p-8 space-y-8">
                            <h3 className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                                <Target size={14} className="text-cyan-500" />
                                Default Study Targets
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2 block">
                                        <Clock size={10} className="inline mr-1" /> Daily Goal (Minutes)
                                    </label>
                                    <input
                                        type="number"
                                        value={dailyGoalMin}
                                        onChange={(e) => setDailyGoalMin(Number(e.target.value))}
                                        min={0}
                                        className="w-full bg-slate-50 dark:bg-zinc-800/50 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-cyan-500 transition-colors"
                                    />
                                    <p className="text-[9px] font-mono text-zinc-400 mt-2">
                                        = {Math.floor(dailyGoalMin / 60)}h {dailyGoalMin % 60}m per day
                                    </p>
                                </div>
                                <div>
                                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2 block">
                                        <Clock size={10} className="inline mr-1" /> Weekly Goal (Minutes)
                                    </label>
                                    <input
                                        type="number"
                                        value={weeklyGoalMin}
                                        onChange={(e) => setWeeklyGoalMin(Number(e.target.value))}
                                        min={0}
                                        className="w-full bg-slate-50 dark:bg-zinc-800/50 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-cyan-500 transition-colors"
                                    />
                                    <p className="text-[9px] font-mono text-zinc-400 mt-2">
                                        = {Math.floor(weeklyGoalMin / 60)}h {weeklyGoalMin % 60}m per week
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2 block">
                                    <Globe size={10} className="inline mr-1" /> Timezone
                                </label>
                                <select
                                    value={timezone}
                                    onChange={(e) => setTimezone(e.target.value)}
                                    className="w-full bg-slate-50 dark:bg-zinc-800/50 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-cyan-500 transition-colors appearance-none cursor-pointer"
                                >
                                    {commonTimezones.map((tz) => (
                                        <option key={tz} value={tz}>{tz.replace(/_/g, " ")}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    onClick={handleSavePreferences}
                                    disabled={isSaving}
                                    className="flex items-center gap-2 px-6 py-3 bg-cyan-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 transition-all disabled:opacity-50"
                                >
                                    {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                                    Save Preferences
                                </button>
                            </div>
                        </div>

                        {/* Quick Stats about current state */}
                        <div className="bg-white dark:bg-zinc-900/60 rounded-3xl border border-slate-200 dark:border-zinc-800/80 p-6 sm:p-8">
                            <h3 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-4 flex items-center gap-2">
                                <Globe size={14} className="text-cyan-500" />
                                Currently Active Configuration
                            </h3>
                            <div className="grid grid-cols-3 gap-4">
                                {[
                                    { label: "Daily Target", value: `${Math.floor(dailyGoalMin / 60)}h ${dailyGoalMin % 60}m`, color: "#06b6d4" },
                                    { label: "Weekly Target", value: `${Math.floor(weeklyGoalMin / 60)}h ${weeklyGoalMin % 60}m`, color: "#10b981" },
                                    { label: "Region", value: timezone.split("/").pop()?.replace(/_/g, " ") || timezone, color: "#8b5cf6" },
                                ].map((item, i) => (
                                    <div key={i} className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/30 border border-slate-100 dark:border-zinc-800/50 text-center">
                                        <p className="text-lg font-black" style={{ color: item.color }}>{item.value}</p>
                                        <p className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest mt-1">{item.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* ─── SECURITY TAB ─── */}
                {activeTab === "security" && (
                    <motion.div
                        key="security"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-6"
                    >
                        <div className="bg-white dark:bg-zinc-900/60 rounded-3xl border border-slate-200 dark:border-zinc-800/80 p-6 sm:p-8 space-y-6">
                            <h3 className="text-xs font-black uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                                <Lock size={14} className="text-violet-500" />
                                Change Password
                            </h3>

                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2 block">
                                        Current Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showCurrentPw ? "text" : "password"}
                                            value={currentPassword}
                                            onChange={(e) => setCurrentPassword(e.target.value)}
                                            className="w-full bg-slate-50 dark:bg-zinc-800/50 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-violet-500 transition-colors pr-12"
                                            placeholder="Enter current password"
                                        />
                                        <button
                                            onClick={() => setShowCurrentPw(!showCurrentPw)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors"
                                        >
                                            {showCurrentPw ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="h-px bg-slate-100 dark:bg-zinc-800" />

                                <div>
                                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2 block">
                                        New Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showNewPw ? "text" : "password"}
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            className="w-full bg-slate-50 dark:bg-zinc-800/50 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-violet-500 transition-colors pr-12"
                                            placeholder="Minimum 6 characters"
                                        />
                                        <button
                                            onClick={() => setShowNewPw(!showNewPw)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors"
                                        >
                                            {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                    {newPassword.length > 0 && newPassword.length < 6 && (
                                        <p className="text-[9px] font-mono text-red-500 mt-1.5">Password too short</p>
                                    )}
                                </div>

                                <div>
                                    <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2 block">
                                        Confirm New Password
                                    </label>
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full bg-slate-50 dark:bg-zinc-800/50 border border-slate-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-violet-500 transition-colors"
                                        placeholder="Re-enter new password"
                                    />
                                    {confirmPassword.length > 0 && confirmPassword !== newPassword && (
                                        <p className="text-[9px] font-mono text-red-500 mt-1.5">Passwords do not match</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    onClick={handleChangePassword}
                                    disabled={isSaving || !currentPassword || !newPassword || !confirmPassword}
                                    className="flex items-center gap-2 px-6 py-3 bg-violet-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-violet-500/20 hover:shadow-violet-500/40 transition-all disabled:opacity-50"
                                >
                                    {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Lock size={14} />}
                                    Update Password
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* ─── DANGER ZONE TAB ─── */}
                {activeTab === "danger" && (
                    <motion.div
                        key="danger"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-6"
                    >
                        <div className="bg-red-500/5 rounded-3xl border-2 border-dashed border-red-500/20 p-6 sm:p-8 space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-red-500/10 text-red-500">
                                    <AlertTriangle size={20} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-black uppercase tracking-widest text-red-500">Danger Zone</h3>
                                    <p className="text-[10px] font-mono text-zinc-400 mt-0.5">Irreversible actions. Proceed with extreme caution.</p>
                                </div>
                            </div>

                            {!showDeleteConfirm ? (
                                <div className="flex items-center justify-between p-5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-red-500/20">
                                    <div>
                                        <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">Delete Account Permanently</p>
                                        <p className="text-[10px] text-zinc-400 font-mono mt-1">Remove all data including sessions, goals, subjects, and streaks</p>
                                    </div>
                                    <button
                                        onClick={() => setShowDeleteConfirm(true)}
                                        className="flex items-center gap-2 px-5 py-2.5 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
                                    >
                                        <Trash2 size={12} />
                                        Delete Account
                                    </button>
                                </div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.98 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="p-6 rounded-2xl bg-white dark:bg-zinc-900/60 border-2 border-red-500/30 space-y-4"
                                >
                                    <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                                        <AlertTriangle size={14} className="text-red-500 shrink-0" />
                                        <p className="text-[10px] font-mono text-red-500">
                                            This action is irreversible. All your data will be permanently deleted.
                                        </p>
                                    </div>

                                    <div>
                                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2 block">
                                            Enter your password to confirm
                                        </label>
                                        <input
                                            type="password"
                                            value={deletePassword}
                                            onChange={(e) => setDeletePassword(e.target.value)}
                                            className="w-full bg-slate-50 dark:bg-zinc-800/50 border border-red-500/20 rounded-xl px-4 py-3 text-sm outline-none focus:border-red-500 transition-colors"
                                            placeholder="Your current password"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-2 block">
                                            Type <span className="text-red-500 font-bold">DELETE</span> to confirm
                                        </label>
                                        <input
                                            value={deleteConfirmText}
                                            onChange={(e) => setDeleteConfirmText(e.target.value)}
                                            className="w-full bg-slate-50 dark:bg-zinc-800/50 border border-red-500/20 rounded-xl px-4 py-3 text-sm outline-none focus:border-red-500 transition-colors font-mono"
                                            placeholder="DELETE"
                                        />
                                    </div>

                                    <div className="flex gap-3 justify-end">
                                        <button
                                            onClick={() => {
                                                setShowDeleteConfirm(false);
                                                setDeletePassword("");
                                                setDeleteConfirmText("");
                                            }}
                                            className="px-5 py-2.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleDeleteAccount}
                                            disabled={isSaving || deleteConfirmText !== "DELETE" || !deletePassword}
                                            className="flex items-center gap-2 px-5 py-2.5 bg-red-500 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-red-500/20 hover:shadow-red-500/40 transition-all disabled:opacity-50"
                                        >
                                            {isSaving ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                                            Permanently Delete
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

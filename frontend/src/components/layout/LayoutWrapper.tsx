"use client";
import React from "react";
import { usePathname } from "next/navigation";
import { SessionProvider } from "@/context/SessionContext";
import Shell from "@/components/layout/Shell";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    // Pages that should NOT have the global shell (like login or landing)
    const noShellPages = ["/login", "/register", "/"];
    const isNoShellPage = noShellPages.includes(pathname);

    if (isNoShellPage) {
        return <>{children}</>;
    }

    return (
        <SessionProvider>
            <Shell>{children}</Shell>
        </SessionProvider>
    );
}

"use client";

import React from "react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LogOut, LayoutDashboard, Database, ClipboardList } from "lucide-react";

export function Navigation() {
  const { data: session } = useSession();

  return (
    <div className="w-full px-4 sticky top-4 z-50">
      <header className="max-w-6xl mx-auto h-16 rounded-2xl glass-panel border border-white/10 px-6 flex items-center justify-between shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
        {/* Left: Logo & Status */}
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="flex items-center gap-2 focus:outline-none">
            <span className="text-lg font-black bg-gradient-to-r from-primary via-[#C084FC] to-secondary bg-clip-text text-transparent tracking-widest uppercase">
              Venture Lens
            </span>
          </Link>
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            SYS: ACTIVE
          </div>
        </div>

        {/* Center: Playful Navigation Links */}
        {session && (
          <nav className="hidden md:flex items-center gap-6 text-xs font-mono font-bold text-muted-foreground">
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 hover:text-foreground transition-colors py-1 focus:outline-none"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-primary" />
              <span>DASHBOARD</span>
            </Link>
            <Link
              href="/reports/new"
              className="flex items-center gap-1.5 hover:text-foreground transition-colors py-1 focus:outline-none"
            >
              <ClipboardList className="h-3.5 w-3.5 text-secondary" />
              <span>NEW AUDIT</span>
            </Link>
          </nav>
        )}

        {/* Right: Profile Info & Connect/Sign Out style Button */}
        {session && (
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-mono font-bold text-foreground leading-tight">
                {session.user?.name || "Analyst"}
              </span>
              <span className="text-[9px] font-mono text-muted-foreground/60 leading-none mt-0.5">
                {session.user?.email}
              </span>
            </div>

            <div className="h-5 w-[1px] bg-white/10 hidden sm:block"></div>

            <Button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="border border-primary/50 hover:border-primary text-primary hover:text-primary-foreground hover:bg-primary/20 font-mono text-[10px] font-bold tracking-widest uppercase py-2 px-4 rounded-full transition-all duration-300 shadow-[0_0_15px_rgba(217,70,239,0.15)] hover:shadow-[0_0_20px_rgba(217,70,239,0.3)] cursor-pointer"
              aria-label="Sign Out"
            >
              <LogOut className="h-3 w-3 mr-1.5 inline-block" />
              <span>DISCONNECT</span>
            </Button>
          </div>
        )}
      </header>
    </div>
  );
}

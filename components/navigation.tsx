"use client";

import React from "react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LogOut, LayoutDashboard, FileSpreadsheet } from "lucide-react";

export function Navigation() {
  const { data: session } = useSession();

  return (
    <header className="w-full border-b border-border bg-[#0C1520]/80 sticky top-0 z-50 backdrop-blur-md">
      <div className="max-w-6xl mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="flex items-center gap-2 focus:outline-none">
            <span className="text-xl font-serif font-semibold text-primary tracking-wide">
              VENTURE LENS
            </span>
          </Link>
          <span className="hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-[#152438] text-secondary border border-border">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            SYS STATUS: ONLINE
          </span>
        </div>

        {session && (
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-mono font-medium text-foreground">
                {session.user?.name || "Analyst Profile"}
              </span>
              <span className="text-[10px] font-mono text-secondary uppercase tracking-wider">
                {session.user?.email}
              </span>
            </div>
            
            <div className="h-6 w-[1px] bg-border hidden sm:block"></div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-secondary hover:text-destructive hover:bg-destructive/10 font-mono text-xs gap-2"
              aria-label="Sign Out"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden xs:inline">DISCONNECT</span>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}

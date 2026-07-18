import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { reports } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Navigation } from "@/components/navigation";
import ReportsGrid from "./reports-grid";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.id) {
    redirect("/login");
  }

  // Direct database query scoped to current user session
  const userReports = await db
    .select()
    .from(reports)
    .where(eq(reports.userId, session.user.id))
    .orderBy(desc(reports.createdAt));

  return (
    <div className="flex flex-col min-h-screen bg-[#07040A] relative overflow-hidden">
      {/* Background aesthetic neon blur nebulas */}
      <div className="absolute top-[10%] left-[-10%] w-[50vw] h-[50vw] max-w-[500px] max-h-[500px] rounded-full bg-primary/5 blur-[100px] pointer-events-none animate-float-slow"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[50vw] h-[50vw] max-w-[500px] max-h-[500px] rounded-full bg-secondary/10 blur-[120px] pointer-events-none animate-float-slower"></div>

      <Navigation />

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-8 z-10 space-y-8">
        {/* Header section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/40 pb-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-black bg-gradient-to-r from-primary to-fuchsia-400 bg-clip-text text-transparent">
              Operational Readings
            </h1>
            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
              Historical business analysis scans registry
            </p>
          </div>
          <Link href="/reports/new" className="self-start sm:self-auto focus:outline-none">
            <Button className="bg-gradient-to-r from-primary via-fuchsia-500 to-secondary text-primary-foreground hover:shadow-[0_0_20px_rgba(217,70,239,0.3)] transition-all duration-300 font-mono text-xs font-bold tracking-widest uppercase gap-2 py-5 px-5 rounded-xl cursor-pointer">
              <Plus className="h-4 w-4" />
              NEW ANALYSIS INTAKE
            </Button>
          </Link>
        </div>

        {/* Reports grid component */}
        <ReportsGrid initialReports={userReports} />
      </main>
    </div>
  );
}

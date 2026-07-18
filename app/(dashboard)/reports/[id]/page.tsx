import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { reports } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { ArrowLeft, Globe, Users, Coins, CheckCircle, AlertTriangle } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { FocusDial } from "@/components/focus-dial";
import DeleteReportButton from "./delete-report-button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

type RiskItem = {
  risk: string;
  mitigation: string;
};

export default async function ReportDetailsPage({ params }: RouteParams) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user?.id) {
    redirect("/login");
  }

  const { id } = await params;

  // Fetch single report, strictly scoped to current logged-in user
  const [report] = await db
    .select()
    .from(reports)
    .where(and(eq(reports.id, id), eq(reports.userId, session.user.id)))
    .limit(1);

  if (!report) {
    notFound();
  }

  const risksList = (report.risks as RiskItem[]) || [];

  return (
    <div className="flex flex-col min-h-screen bg-[#07040A] relative overflow-hidden">
      {/* Background aesthetic neon blur nebulas */}
      <div className="absolute top-[10%] left-[-10%] w-[50vw] h-[50vw] max-w-[500px] max-h-[500px] rounded-full bg-primary/5 blur-[100px] pointer-events-none animate-float-slow"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[50vw] h-[50vw] max-w-[500px] max-h-[500px] rounded-full bg-secondary/10 blur-[120px] pointer-events-none animate-float-slower"></div>

      <Navigation />

      <main className="flex-1 max-w-[1400px] w-full mx-auto p-4 md:p-8 z-10 space-y-8">
        
        {/* Navigation actions bar */}
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-xs font-mono text-muted-foreground/80 hover:text-primary transition-colors focus:outline-none group">
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <span>BACK TO OPERATION LOG</span>
          </Link>
          <DeleteReportButton id={report.id} />
        </div>

        {/* 2-Column Control Deck Layout for optimal visibility */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Column 1: Scanner Telemetry & Input parameters (col-span-4) */}
          <div className="lg:col-span-4 glass-panel bg-[#0B0515]/80 p-6 rounded-3xl border border-white/10 flex flex-col justify-between min-h-[500px] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)]">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <span className="text-[9px] font-mono font-bold text-primary uppercase tracking-widest">
                  [SCAN_TELEMETRY]
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#10B981]"></span>
              </div>
              
              {/* Dial component */}
              <div className="flex items-center justify-center py-5 bg-[#0E071A]/40 rounded-2xl border border-white/5">
                <FocusDial score={report.feasibilityScore} size={160} showLabel={true} />
              </div>
            </div>

            {/* Inputs list in Column 1 */}
            <div className="space-y-4 mt-6 pt-4 border-t border-white/5 font-mono text-[10px]">
              <span className="text-[8px] uppercase tracking-wider text-muted-foreground/45 block mb-1">
                Input variables
              </span>
              <div className="space-y-3">
                <div>
                  <span className="text-primary font-bold block mb-1">[01] BUSINESS IDEA</span>
                  <p className="text-foreground leading-relaxed bg-[#0A0514]/70 p-4 rounded-xl border border-white/5 text-[11px] min-h-[180px] max-h-[300px] overflow-y-auto italic scrollbar-thin">
                    &ldquo;{report.ideaText}&rdquo;
                  </p>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-secondary font-bold flex items-center gap-1">
                    <Globe className="h-3 w-3" />
                    MARKET:
                  </span>
                  <span className="text-foreground truncate max-w-[170px] font-semibold">{report.market}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-primary font-bold flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    AUDIENCE:
                  </span>
                  <span className="text-foreground truncate max-w-[170px] font-semibold">{report.audience}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-amber-400 font-bold flex items-center gap-1">
                    <Coins className="h-3 w-3" />
                    BUDGET:
                  </span>
                  <span className="text-foreground truncate max-w-[170px] font-semibold">{report.budget || "N/A"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Comprehensive Evaluation Deck (col-span-8) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* System Verdict Card */}
            <div className="glass-panel rounded-3xl p-6 md:p-8 relative overflow-hidden bg-[#0B0515]/65 border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.35)] space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <span className="text-[9px] font-mono tracking-widest text-primary uppercase font-bold bg-[#D946EF]/10 border border-[#D946EF]/20 px-2.5 py-1 rounded-lg inline-block">
                  SYSTEM VERDICT READOUT
                </span>
                <div className="text-[9px] font-mono text-muted-foreground/60 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#10B981]"></span>
                  <span>CALIBRATION CONFIRMED</span>
                </div>
              </div>
              <h2 className="text-base md:text-lg font-sans font-bold text-foreground leading-relaxed">
                {report.verdict}
              </h2>
            </div>

            {/* Market & Competition Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Market Demand Card */}
              <div className="glass-panel bg-[#0E081A]/35 hover:bg-[#150E26]/40 transition-colors border border-white/5 rounded-2xl p-6 relative shadow-[0_4px_24px_rgba(0,0,0,0.2)] space-y-3">
                <div className="text-xs font-mono uppercase tracking-widest text-primary flex items-center gap-1.5 font-bold border-b border-white/5 pb-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  Market Demand
                </div>
                <p className="text-[12px] font-mono leading-relaxed text-muted-foreground/90">
                  {report.marketDemand}
                </p>
              </div>

              {/* Competition Card */}
              <div className="glass-panel bg-[#0E081A]/35 hover:bg-[#150E26]/40 transition-colors border border-white/5 rounded-2xl p-6 relative shadow-[0_4px_24px_rgba(0,0,0,0.2)] space-y-3">
                <div className="text-xs font-mono uppercase tracking-widest text-secondary flex items-center gap-1.5 font-bold border-b border-white/5 pb-2">
                  <CheckCircle className="h-4 w-4 text-secondary" />
                  Competition Landscape
                </div>
                <p className="text-[12px] font-mono leading-relaxed text-muted-foreground/90">
                  {report.competition}
                </p>
              </div>

            </div>

            {/* Risk & Mitigation Matrix */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-xs font-mono uppercase tracking-widest text-amber-400 font-bold">
                  [RISK_MITIGATION_MATRIX]
                </span>
                <span className="text-[9px] font-mono text-muted-foreground/50 uppercase">
                  {risksList.length} items cataloged
                </span>
              </div>

              <div className="space-y-4">
                {risksList.map((item, index) => (
                  <div
                    key={index}
                    className="glass-panel border border-white/5 bg-[#0F0A1D]/25 hover:bg-[#180F2C]/35 rounded-2xl p-5 flex items-start gap-4 transition-colors"
                  >
                    <div className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-lg bg-[#EF4444]/10 border border-[#EF4444]/25 font-mono text-xs font-bold text-[#EF4444] shadow-[0_0_12px_rgba(239,68,68,0.15)]">
                      {String(index + 1).padStart(2, "0")}
                    </div>
                    <div className="space-y-3 font-mono text-[11px] flex-1">
                      <div>
                        <span className="text-[9px] uppercase tracking-widest text-[#EF4444] font-bold block mb-1">
                          IDENTIFIED RISK
                        </span>
                        <p className="text-foreground leading-relaxed font-bold">
                          {item.risk}
                        </p>
                      </div>
                      <div className="border-t border-white/5 pt-2.5">
                        <span className="text-[9px] uppercase tracking-widest text-primary font-bold block mb-1">
                          MITIGATION MEASURE
                        </span>
                        <p className="text-muted-foreground/95 leading-relaxed">
                          {item.mitigation}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

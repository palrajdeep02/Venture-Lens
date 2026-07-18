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
    <div className="flex flex-col min-h-screen bg-[#0F1B2B] relative">
      {/* Background grid markings */}
      <div className="absolute inset-0 pointer-events-none opacity-5 bg-[linear-gradient(to_right,#5B7A99_1px,transparent_1px),linear-gradient(to_bottom,#5B7A99_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>

      <Navigation />

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-8 z-10 space-y-8">
        
        {/* Navigation actions bar */}
        <div className="flex items-center justify-between border-b border-border/40 pb-4">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-xs font-mono text-secondary hover:text-primary transition-colors focus:outline-none">
            <ArrowLeft className="h-3.5 w-3.5" />
            BACK TO OPERATION LOG
          </Link>
          <DeleteReportButton id={report.id} />
        </div>

        {/* Top Verdict Row: Score Dial and Verdict text */}
        <div className="border border-border bg-card rounded-lg p-6 md:p-8 flex flex-col md:flex-row items-center md:items-stretch gap-8 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-8 h-[2px] w-16 bg-primary"></div>
          
          {/* Dial on the left */}
          <div className="flex items-center justify-center border border-border/30 rounded-lg p-6 bg-[#0C1520]/50 shrink-0 min-w-[200px]">
            <FocusDial score={report.feasibilityScore} size={150} showLabel={true} />
          </div>

          {/* Verdict Text beside it */}
          <div className="flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-[10px] font-mono tracking-widest text-primary uppercase font-bold">
                SYSTEM VERDICT READOUT
              </span>
              <h2 className="text-xl md:text-2xl font-serif font-semibold text-foreground leading-relaxed">
                {report.verdict}
              </h2>
            </div>
            <div className="text-[10px] font-mono text-secondary border-t border-border/40 pt-4 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              <span>CALIBRATION CONFIRMED: SCAN REPLICABLE</span>
            </div>
          </div>
        </div>

        {/* Section divider */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Left panel: Target Intake Variables */}
          <div className="md:col-span-1 space-y-6">
            <div className="space-y-1">
              <h3 className="text-xs font-mono uppercase tracking-widest text-secondary font-bold">
                INTAKE VARIABLES
              </h3>
              <p className="text-[10px] font-mono text-secondary/60 uppercase">
                Original scanning configurations
              </p>
            </div>

            <div className="border border-border bg-card/40 rounded-lg p-6 space-y-6 font-mono text-xs text-secondary">
              
              <div className="space-y-2">
                <span className="text-[9px] uppercase tracking-widest text-primary block">
                  [01] BUSINESS IDEA
                </span>
                <p className="text-foreground leading-relaxed bg-[#0C1520]/50 p-3 rounded border border-border/20 max-h-[220px] overflow-y-auto italic">
                  &ldquo;{report.ideaText}&rdquo;
                </p>
              </div>

              <div className="space-y-2 border-t border-border/20 pt-4">
                <span className="text-[9px] uppercase tracking-widest text-primary block flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5" />
                  [02] TARGET MARKET Context
                </span>
                <span className="text-foreground font-semibold block bg-[#0C1520]/50 px-3 py-2 rounded border border-border/20 truncate">
                  {report.market}
                </span>
              </div>

              <div className="space-y-2 border-t border-border/20 pt-4">
                <span className="text-[9px] uppercase tracking-widest text-primary block flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" />
                  [03] TARGET DEMOGRAPHIC
                </span>
                <span className="text-foreground font-semibold block bg-[#0C1520]/50 px-3 py-2 rounded border border-border/20 truncate">
                  {report.audience}
                </span>
              </div>

              <div className="space-y-2 border-t border-border/20 pt-4">
                <span className="text-[9px] uppercase tracking-widest text-primary block flex items-center gap-1.5">
                  <Coins className="h-3.5 w-3.5" />
                  [04] FUNDING BUDGET
                </span>
                <span className="text-foreground font-semibold block bg-[#0C1520]/50 px-3 py-2 rounded border border-border/20 truncate">
                  {report.budget || "Not provided"}
                </span>
              </div>

            </div>
          </div>

          {/* Right panel: Analysis Output */}
          <div className="md:col-span-2 space-y-8">
            
            {/* Market & Competition Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Market Demand Card */}
              <Card className="bg-card border-border relative">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-border"></div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-mono uppercase tracking-widest text-secondary flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    Market Demand
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs font-mono leading-relaxed text-foreground/90">
                  {report.marketDemand}
                </CardContent>
              </Card>

              {/* Competition Card */}
              <Card className="bg-card border-border relative">
                <div className="absolute top-0 left-0 w-full h-[1px] bg-border"></div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-mono uppercase tracking-widest text-secondary flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-primary" />
                    Competition Landscape
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs font-mono leading-relaxed text-foreground/90">
                  {report.competition}
                </CardContent>
              </Card>

            </div>

            {/* Risk & Mitigation Checklist */}
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-xs font-mono uppercase tracking-widest text-secondary font-bold">
                  CONSTRAINTS & RISK CHECKLIST
                </h3>
                <p className="text-[10px] font-mono text-secondary/60 uppercase">
                  Identified issues ranked with concrete mitigation options
                </p>
              </div>

              <div className="space-y-4">
                {risksList.map((item, index) => (
                  <div
                    key={index}
                    className="border border-border/60 bg-card rounded-lg p-5 flex items-start gap-4 relative"
                  >
                    <div className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded bg-destructive/10 border border-destructive/20 font-mono text-xs font-bold text-destructive">
                      {String(index + 1).padStart(2, "0")}
                    </div>
                    <div className="space-y-3 font-mono text-xs">
                      <div>
                        <span className="text-[9px] uppercase tracking-widest text-destructive font-bold block mb-1">
                          IDENTIFIED RISK
                        </span>
                        <p className="text-foreground leading-relaxed font-semibold">
                          {item.risk}
                        </p>
                      </div>
                      <div className="border-t border-border/20 pt-2.5">
                        <span className="text-[9px] uppercase tracking-widest text-primary font-bold block mb-1">
                          MITIGATION COUNTER-MEASURE
                        </span>
                        <p className="text-secondary leading-relaxed">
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
